(() => {
  'use strict';

  /* =========================================================
     1. STATE & CRYPTOGRAPHIC PDF UNLOCK (AES-256-GCM)
     ========================================================= */
  const STORAGE_KEY = 'ded_moroz_skazka_v3';

  const VALID_NAME_TOKENS = [
    'лена', 'елена', 'леночка', 'ленуся', 'ленуля', 'ленок',
    'ленчик', 'ленуська', 'еленка', 'ленулька', 'алёна', 'алена', 'алёнка', 'аленка'
  ];

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        return {
          slide: typeof p.slide === 'string' ? p.slide : 'welcome',
          displayName: typeof p.displayName === 'string' ? p.displayName : 'Лена',
          musicEnabled: p.musicEnabled !== false
        };
      }
    } catch (_) {}
    return { slide: 'welcome', displayName: 'Лена', musicEnabled: true };
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  const state = loadState();
  let currentSlide = 'welcome';
  let decryptedPdfBlob = null;
  let decryptedPdfUrl = null;
  let isTransitioning = false;
  let rummageTimers = [];
  let farewellTimerId = null;
  let farewellSurpriseReady = false;
  const PDF_FILENAME = 'Билеты_Пикник_30_апреля_2027.pdf';

  // Extract surname candidates from typed or spoken Russian text
  function extractSurnameCandidates(rawText) {
    const clean = rawText
      .toLowerCase()
      .replace(/ё/g, 'е')
      .replace(/[^а-яa-z\s-]/g, ' ')
      .trim();
    if (!clean) return [];
    const words = clean.split(/\s+/).filter(Boolean);
    const set = new Set([clean]);
    words.forEach((w) => set.add(w));
    return Array.from(set);
  }

  async function tryDecryptTicketsWithText(rawInput) {
    const candidates = extractSurnameCandidates(rawInput);
    if (!candidates.length) return false;

    const resp = await fetch('assets/tickets.enc', { cache: 'no-store' });
    if (!resp.ok) throw new Error('Не удалось загрузить файл');
    const buf = new Uint8Array(await resp.arrayBuffer());
    const salt = buf.slice(0, 16);
    const iv = buf.slice(16, 28);
    const ciphertext = buf.slice(28);

    const enc = new TextEncoder();
    for (const candidate of candidates) {
      try {
        const keyMaterial = await crypto.subtle.importKey(
          'raw',
          enc.encode(candidate),
          { name: 'PBKDF2' },
          false,
          ['deriveKey']
        );
        const aesKey = await crypto.subtle.deriveKey(
          { name: 'PBKDF2', salt, iterations: 120000, hash: 'SHA-256' },
          keyMaterial,
          { name: 'AES-GCM', length: 256 },
          false,
          ['decrypt']
        );
        const plainBuf = await crypto.subtle.decrypt(
          { name: 'AES-GCM', iv },
          aesKey,
          ciphertext
        );
        decryptedPdfBlob = new Blob([plainBuf], { type: 'application/pdf' });
        if (decryptedPdfUrl) {
          try { URL.revokeObjectURL(decryptedPdfUrl); } catch (_) {}
        }
        decryptedPdfUrl = URL.createObjectURL(decryptedPdfBlob);
        syncDirectPdfLink();
        try { sessionStorage.setItem('skazka_k', candidate); } catch (_) {}
        return true;
      } catch (_) {}
    }
    return false;
  }

  async function restorePdfFromSession() {
    try {
      const k = sessionStorage.getItem('skazka_k');
      if (k && !decryptedPdfBlob) {
        await tryDecryptTicketsWithText(k);
      }
    } catch (_) {}
  }

  function syncDirectPdfLink() {
    if (!els.directPdfLink) return;
    if (decryptedPdfUrl) {
      els.directPdfLink.href = decryptedPdfUrl;
      els.directPdfLink.setAttribute('download', PDF_FILENAME);
    }
  }

  function showDownloadStatus(msg, showFallbackLink = false) {
    if (els.downloadStatus) {
      els.downloadStatus.textContent = msg;
      els.downloadStatus.classList.remove('hidden');
    }
    if (els.directPdfLink && decryptedPdfUrl && showFallbackLink) {
      syncDirectPdfLink();
      els.directPdfLink.classList.remove('hidden');
    }
  }

  function fallbackAnchorDownload() {
    if (!decryptedPdfBlob) return;
    if (!decryptedPdfUrl) {
      decryptedPdfUrl = URL.createObjectURL(decryptedPdfBlob);
    }
    syncDirectPdfLink();

    const a = document.createElement('a');
    a.href = decryptedPdfUrl;
    a.download = PDF_FILENAME;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();

    showDownloadStatus('Билеты скачиваются! Если не открылись — жми ссылку ниже:', true);
  }

  async function triggerPdfDownload() {
    if (!decryptedPdfBlob) {
      els.unlockPdfInput.value = '';
      els.unlockPdfFeedback.textContent = '';
      els.unlockPdfModal.classList.remove('hidden');
      setTimeout(() => els.unlockPdfInput.focus(), 120);
      return;
    }

    sfx.playGrandFanfare();
    fx.launchFireworksShow(5);

    // 1. On iPhone / Android: native iOS Share Sheet (Save to Files / Open / Send) is the most reliable!
    const isMobile = /iPad|iPhone|iPod|Android/i.test(navigator.userAgent);
    if (isMobile && typeof navigator.share === 'function' && typeof File === 'function') {
      try {
        const pdfFile = new File([decryptedPdfBlob], PDF_FILENAME, { type: 'application/pdf' });
        if (!navigator.canShare || navigator.canShare({ files: [pdfFile] })) {
          showDownloadStatus('Выбери «Сохранить в Файлы» или отправь себе!', true);
          await navigator.share({
            files: [pdfFile],
            title: 'Билеты на концерт группы Пикник'
          });
          showDownloadStatus('Билеты сохранены! Приятного концерта! 🎄', true);
          return;
        }
      } catch (err) {
        if (err && err.name === 'AbortError') {
          showDownloadStatus('Нажми ещё раз, когда захочешь сохранить билеты!', true);
          return;
        }
        // Any other error -> fall through cleanly to direct anchor download
      }
    }

    // 2. Direct <a download> (works natively on Desktop & iOS Safari 13+) + visible fallback link
    fallbackAnchorDownload();
  }

  /* =========================================================
     2. COZY CLASSIC MUSIC-BOX "В ЛЕСУ РОДИЛАСЬ ЁЛОЧКА" + SFX
     ========================================================= */
  class ClassicYolochkaAudio {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.reverbIn = null;
      this.isPlaying = false;
      this.timerId = null;
      this.eventIdx = 0;
      this.nextTime = 0;
      this.currentVol = 0;
      this.fadeRaf = null;
      this.iosLabel = document.getElementById('iosHapticLabel');

      this.N = {
        C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, Ab3: 207.65, A3: 220.00, B3: 246.94,
        C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
        C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00, B5: 987.77,
        C6: 1046.50, D6: 1174.66, E6: 1318.51, G6: 1567.98
      };

      this.BEAT = 0.48;
      this.score = [
        { d: 0.78, m: 'G4', b: ['C3', 'G3', 'E4'] },
        { d: 0.88, m: 'E5' },
        { d: 0.76, m: 'E5' },
        { d: 0.82, m: 'D5', b: ['G3', 'B3', 'F4'] },
        { d: 0.82, m: 'E5', b: ['C3', 'G3', 'E4'] },
        { d: 0.90, m: 'C5' },
        { d: 0.78, m: 'G4', b: ['G3', 'D4'] },
        { d: 1.24, m: 'G4' },

        { d: 0.78, m: 'G4', b: ['C3', 'G3', 'E4'] },
        { d: 0.88, m: 'E5' },
        { d: 0.76, m: 'E5' },
        { d: 0.86, m: 'F5', b: ['F3', 'C4', 'A4'] },
        { d: 0.86, m: 'D5', b: ['G3', 'D4', 'B4'] },
        { d: 1.75, m: 'G5', b: ['G3', 'B3', 'D4'] },

        { d: 0.78, m: 'G5', b: ['F3', 'C4', 'A4'] },
        { d: 0.92, m: 'A5' },
        { d: 0.78, m: 'A5' },
        { d: 0.86, m: 'F5', b: ['D3', 'A3', 'F4'] },
        { d: 0.78, m: 'F5' },
        { d: 0.86, m: 'E5', b: ['C3', 'G3', 'E4'] },
        { d: 0.82, m: 'D5', b: ['G3', 'D4', 'F4'] },
        { d: 1.18, m: 'C5', b: ['A3', 'E4', 'C5'] },

        { d: 0.78, m: 'G4', b: ['D3', 'A3', 'F4'] },
        { d: 0.88, m: 'E5' },
        { d: 0.78, m: 'E5' },
        { d: 0.86, m: 'D5', b: ['F3', 'Ab3', 'D4'] },
        { d: 0.88, m: 'E5', b: ['G3', 'D4', 'B4'] },
        { d: 1.95, m: 'C5', b: ['C3', 'G3', 'E4', 'C5'] },
        { d: 0.95, m: null }
      ];
    }

    initCtx() {
      if (this.ctx) return true;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();

      this.master = this.ctx.createGain();
      this.master.gain.value = 0;
      this.master.connect(this.ctx.destination);

      this.reverbIn = this.ctx.createGain();
      this.reverbIn.gain.value = 1;
      this.reverbIn.connect(this.master);

      const delay = this.ctx.createDelay(1.0);
      delay.delayTime.value = 0.34;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1650;
      const fb = this.ctx.createGain();
      fb.gain.value = 0.28;
      const wet = this.ctx.createGain();
      wet.gain.value = 0.34;

      this.reverbIn.connect(delay);
      delay.connect(lp);
      lp.connect(fb);
      fb.connect(delay);
      lp.connect(wet);
      wet.connect(this.master);
      return true;
    }

    rampMaster(targetVol, durationMs, cubic = false) {
      if (!this.master) return;
      if (this.fadeRaf) cancelAnimationFrame(this.fadeRaf);
      const from = this.currentVol;
      const start = performance.now();
      const step = (now) => {
        const p = Math.min(1, (now - start) / Math.max(50, durationMs));
        const e = cubic ? (p * p * p) : p;
        const v = from + (targetVol - from) * e;
        this.currentVol = v;
        if (this.master && this.ctx) {
          this.master.gain.setValueAtTime(v, this.ctx.currentTime);
        }
        if (p < 1) {
          this.fadeRaf = requestAnimationFrame(step);
        } else {
          this.fadeRaf = null;
        }
      };
      this.fadeRaf = requestAnimationFrame(step);
    }

    startIfEnabled() {
      if (!state.musicEnabled) return;
      if (!this.initCtx()) return;
      if (this.isPlaying) {
        if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
        return;
      }
      this.isPlaying = true;
      this.currentVol = 0;
      this.master.gain.value = 0;

      const kick = () => {
        if (!state.musicEnabled || !this.ctx) return;
        this.master.gain.setValueAtTime(0, this.ctx.currentTime);
        this.nextTime = this.ctx.currentTime + 0.06;
        if (!this.timerId) {
          this.timerId = setInterval(() => this.scheduler(), 80);
        }
        // Smooth 3-second fade-in from complete silence!
        this.rampMaster(0.22, 3000, true);
      };

      if (this.ctx.state === 'suspended') {
        this.ctx.resume().then(kick).catch(() => { this.isPlaying = false; });
      } else {
        kick();
      }
    }

    setEnabled(enabled) {
      if (enabled) {
        if (this.isPlaying && this.ctx) {
          if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
          this.rampMaster(0.22, 2400, true);
        } else {
          this.startIfEnabled();
        }
      } else if (this.ctx && this.master) {
        this.rampMaster(0, 320, false);
      }
    }

    // Temporarily release iOS audio session so Safari microphone / SpeechRecognition can capture cleanly!
    pauseForVoice() {
      if (this.ctx && this.ctx.state === 'running') {
        this.ctx.suspend().catch(() => {});
      }
    }

    resumeAfterVoice() {
      if (state.musicEnabled && this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    playMusicBoxNote(freq, t, dur) {
      const o1 = this.ctx.createOscillator();
      const g1 = this.ctx.createGain();
      o1.type = 'sine';
      o1.frequency.setValueAtTime(freq, t);
      g1.gain.setValueAtTime(0.0001, t);
      g1.gain.exponentialRampToValueAtTime(0.125, t + 0.012);
      g1.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o1.connect(g1);
      g1.connect(this.reverbIn);
      o1.start(t);
      o1.stop(t + dur + 0.05);

      const o2 = this.ctx.createOscillator();
      const g2 = this.ctx.createGain();
      o2.type = 'sine';
      o2.frequency.setValueAtTime(freq * 2, t);
      g2.gain.setValueAtTime(0.0001, t);
      g2.gain.exponentialRampToValueAtTime(0.028, t + 0.008);
      g2.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.45);
      o2.connect(g2);
      g2.connect(this.reverbIn);
      o2.start(t);
      o2.stop(t + dur * 0.5);
    }

    playWarmChord(notes, t, dur) {
      notes.forEach((n, idx) => {
        const f = this.N[n];
        if (!f) return;
        const nt = t + idx * 0.045;
        const o = this.ctx.createOscillator();
        const lp = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(f, nt);
        lp.type = 'lowpass';
        lp.frequency.value = 900;
        g.gain.setValueAtTime(0.0001, nt);
        g.gain.exponentialRampToValueAtTime(0.042, nt + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, nt + dur);
        o.connect(lp);
        lp.connect(g);
        g.connect(this.reverbIn);
        o.start(nt);
        o.stop(nt + dur + 0.05);
      });
    }

    scheduler() {
      if (!this.ctx || !state.musicEnabled || document.hidden) return;
      if (this.nextTime < this.ctx.currentTime - 0.5) {
        this.nextTime = this.ctx.currentTime + 0.08;
      }
      while (this.nextTime < this.ctx.currentTime + 0.25) {
        const ev = this.score[this.eventIdx];
        const t = this.nextTime;
        const durSec = ev.d * this.BEAT;
        if (ev.b) this.playWarmChord(ev.b, t, Math.max(1.2, durSec * 2.1));
        if (ev.m && this.N[ev.m]) this.playMusicBoxNote(this.N[ev.m], t, Math.max(1.1, durSec * 1.8));
        this.nextTime += durSec;
        this.eventIdx = (this.eventIdx + 1) % this.score.length;
      }
    }

    vibrate(pattern) {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try { navigator.vibrate(pattern); return; } catch (_) {}
      }
      if (this.iosLabel) {
        try { this.iosLabel.click(); } catch (_) {}
      }
    }

    sfxTone(freq, start, dur, type = 'sine', peak = 0.09, endFreq = null) {
      if (!state.musicEnabled) return;
      if (!this.ctx) this.initCtx();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, start);
      if (endFreq) o.frequency.exponentialRampToValueAtTime(endFreq, start + dur);
      g.gain.setValueAtTime(0.0001, start);
      g.gain.exponentialRampToValueAtTime(peak, start + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      o.connect(g);
      g.connect(this.ctx.destination);
      o.start(start);
      o.stop(start + dur + 0.03);
    }

    playTap() {
      this.startIfEnabled();
      this.vibrate(14);
      if (!state.musicEnabled || !this.ctx) return;
      const now = this.ctx.currentTime;
      this.sfxTone(740, now, 0.07, 'triangle', 0.06, 1020);
    }

    playPageTurn() {
      this.startIfEnabled();
      this.vibrate(16);
      if (!state.musicEnabled || !this.ctx) return;
      const now = this.ctx.currentTime;
      this.sfxTone(587.33, now, 0.14, 'sine', 0.055, 880);
      this.sfxTone(1174.66, now + 0.04, 0.18, 'sine', 0.035);
    }

    playSleighBells() {
      if (!state.musicEnabled) return;
      if (!this.ctx) this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      [2093, 2637, 3136, 3520, 4186].forEach((f, i) => {
        this.sfxTone(f, now + i * 0.045, 0.28, 'sine', 0.045);
      });
    }

    playSackRustle(durationSec = 3.2) {
      this.vibrate([20, 95, 22, 95, 25, 95, 30]);
      if (!state.musicEnabled) return;
      if (!this.ctx) this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      try {
        const sr = this.ctx.sampleRate;
        const buf = this.ctx.createBuffer(1, Math.floor(sr * durationSec), sr);
        const data = buf.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.Q.value = 1.7;
        bp.frequency.setValueAtTime(620, now);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        for (let k = 0; k < 6; k++) {
          const t0 = now + k * 0.50;
          bp.frequency.setValueAtTime(480 + (k % 2) * 340, t0);
          g.gain.linearRampToValueAtTime(0.085, t0 + 0.14);
          g.gain.linearRampToValueAtTime(0.014, t0 + 0.42);
        }
        g.gain.linearRampToValueAtTime(0.0001, now + durationSec);
        src.connect(bp);
        bp.connect(g);
        g.connect(this.ctx.destination);
        src.start(now);
        src.stop(now + durationSec + 0.05);
      } catch (_) {}

      setTimeout(() => this.playSleighBells(), 900);
      setTimeout(() => this.playSleighBells(), 1950);
      setTimeout(() => this.playSleighBells(), 2750);
    }

    playDecoyPop() {
      this.vibrate([22, 45, 22]);
      if (!state.musicEnabled || !this.ctx) return;
      const now = this.ctx.currentTime;
      this.sfxTone(310, now, 0.16, 'triangle', 0.10, 560);
      this.sfxTone(523.25, now + 0.12, 0.28, 'sine', 0.08, 392);
    }

    playGrandFanfare() {
      this.vibrate([28, 50, 28, 50, 75]);
      this.playSleighBells();
      if (!state.musicEnabled || !this.ctx) return;
      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98, 2093.0];
      notes.forEach((f, i) => {
        this.sfxTone(f, now + i * 0.068, 0.95, 'sine', 0.09);
        this.sfxTone(f * 1.5, now + i * 0.068 + 0.02, 0.45, 'triangle', 0.03);
      });
    }

    playSurpriseJingle() {
      this.vibrate([25, 60, 35, 60, 45]);
      this.playSleighBells();
      setTimeout(() => this.playSleighBells(), 380);
      if (!state.musicEnabled || !this.ctx) return;
      const now = this.ctx.currentTime;
      [659.25, 783.99, 987.77, 1318.51].forEach((f, i) => {
        this.sfxTone(f, now + i * 0.075, 0.65, 'sine', 0.085);
      });
    }
  }

  const sfx = new ClassicYolochkaAudio();

  /* =========================================================
     3. PARTICLE ENGINE: SNOWFALL + TAP SPARKLES + SACK MAGIC + FIREWORKS!
     ========================================================= */
  class FairytaleFX {
    constructor() {
      this.snowC = document.getElementById('snowCanvas');
      this.snowCtx = this.snowC.getContext('2d');
      this.fxC = document.getElementById('fxCanvas');
      this.fxCtx = this.fxC.getContext('2d');
      this.w = window.innerWidth;
      this.h = window.innerHeight;
      this.particles = [];
      this.flakes = [];
      this.bokeh = [];

      this.resize();
      window.addEventListener('resize', () => this.resize());
      this.initSnow();
      this.loop();
    }

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.w = window.innerWidth;
      this.h = window.innerHeight;
      [this.snowC, this.fxC].forEach((c) => {
        c.width = this.w * dpr;
        c.height = this.h * dpr;
      });
      this.snowCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    initSnow() {
      this.flakes = Array.from({ length: 78 }, (_, i) => ({
        x: Math.random() * this.w,
        y: Math.random() * this.h,
        r: i < 50 ? Math.random() * 1.9 + 0.8 : Math.random() * 3.1 + 2.0,
        vy: i < 50 ? Math.random() * 0.6 + 0.28 : Math.random() * 1.05 + 0.5,
        vx: (Math.random() - 0.5) * 0.4,
        d: Math.random() * Math.PI * 2,
        a: Math.random() * 0.5 + 0.26
      }));

      this.bokeh = Array.from({ length: 16 }, () => ({
        x: Math.random() * this.w,
        y: Math.random() * this.h * 0.65,
        r: Math.random() * 20 + 10,
        p: Math.random() * Math.PI * 2
      }));
    }

    drawStar(ctx, x, y, r, rot, color, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const rad = i % 2 === 0 ? r : r * 0.36;
        const ang = (i * Math.PI) / 4;
        if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    burstTap(x, y) {
      const colors = ['#ffe79e', '#ffffff', '#ffd06b', '#b8e4ff'];
      for (let i = 0; i < 16; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = Math.random() * 3.6 + 1.2;
        this.particles.push({
          x, y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 0.8,
          g: 0.06,
          r: Math.random() * 4.5 + 2.2,
          rot: Math.random() * 6.28,
          vrot: (Math.random() - 0.5) * 0.16,
          life: 1,
          decay: 0.028 + Math.random() * 0.018,
          color: colors[i % colors.length],
          shape: i % 2 === 0 ? 'star' : 'dot'
        });
      }
    }

    burstFromSack(goldIntense = false) {
      const cx = this.w / 2;
      const cy = this.h * 0.46;
      const count = goldIntense ? 34 : 20;
      const colors = goldIntense
        ? ['#fff4c4', '#ffd366', '#ffb732', '#ffffff']
        : ['#e8f6ff', '#ffe49e', '#ffb599', '#ffffff'];

      for (let i = 0; i < count; i++) {
        const ang = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
        const spd = Math.random() * (goldIntense ? 7.5 : 5.5) + 2.2;
        this.particles.push({
          x: cx + (Math.random() - 0.5) * 70,
          y: cy + (Math.random() - 0.5) * 30,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          g: 0.11,
          r: Math.random() * 6.5 + 2.8,
          rot: Math.random() * 6.28,
          vrot: (Math.random() - 0.5) * 0.2,
          life: 1,
          decay: 0.016 + Math.random() * 0.012,
          color: colors[i % colors.length],
          shape: i % 3 === 0 ? 'confetti' : 'star'
        });
      }
    }

    launchFirework(cx, cy) {
      const palettes = [
        ['#fff4bd', '#ffd257', '#ff9d2e', '#ffffff'],
        ['#ffe69c', '#ff6e7b', '#ffd166', '#ffffff'],
        ['#d6f4ff', '#ffe794', '#7df0c4', '#ffffff']
      ];
      const pal = palettes[Math.floor(Math.random() * palettes.length)];
      for (let i = 0; i < 46; i++) {
        const ang = (Math.PI * 2 * i) / 46 + (Math.random() - 0.5) * 0.16;
        const spd = Math.random() * 6.8 + 2.0;
        this.particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 0.9,
          g: 0.085,
          r: Math.random() * 6.5 + 2.8,
          rot: Math.random() * 6.28,
          vrot: (Math.random() - 0.5) * 0.22,
          life: 1,
          decay: 0.011 + Math.random() * 0.008,
          color: pal[i % pal.length],
          shape: i % 3 === 0 ? 'confetti' : (i % 2 === 0 ? 'star' : 'dot')
        });
      }
    }

    launchFireworksShow(bursts = 4) {
      for (let b = 0; b < bursts; b++) {
        setTimeout(() => {
          const rx = this.w * (0.22 + Math.random() * 0.56);
          const ry = this.h * (0.18 + Math.random() * 0.32);
          this.launchFirework(rx, ry);
        }, b * 360);
      }
    }

    triggerFlash() {
      els.magicFlash.classList.remove('fire');
      void els.magicFlash.offsetWidth;
      els.magicFlash.classList.add('fire');
    }

    loop() {
      // 1. Snow + warm fairy lights
      const sctx = this.snowCtx;
      sctx.clearRect(0, 0, this.w, this.h);

      for (const b of this.bokeh) {
        b.p += 0.016;
        const a = 0.045 + 0.065 * (0.5 + 0.5 * Math.sin(b.p));
        sctx.fillStyle = `rgba(255, 214, 122, ${a.toFixed(3)})`;
        sctx.beginPath();
        sctx.arc(b.x % this.w, b.y % this.h, b.r, 0, Math.PI * 2);
        sctx.fill();
      }

      for (const f of this.flakes) {
        f.d += 0.018;
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.d) * 0.34;
        if (f.y > this.h + 10) { f.y = -10; f.x = Math.random() * this.w; }
        if (f.x < -10) f.x = this.w + 10;
        if (f.x > this.w + 10) f.x = -10;
        sctx.fillStyle = `rgba(235, 246, 255, ${f.a.toFixed(2)})`;
        sctx.beginPath();
        sctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        sctx.fill();
      }

      // 2. FX particles (sparkles, sack bursts, fireworks)
      const fctx = this.fxCtx;
      fctx.clearRect(0, 0, this.w, this.h);
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.g;
        p.vx *= 0.985;
        p.rot += p.vrot;
        p.life -= p.decay;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        if (p.shape === 'star') {
          this.drawStar(fctx, p.x, p.y, p.r, p.rot, p.color, p.life);
        } else if (p.shape === 'confetti') {
          fctx.save();
          fctx.translate(p.x, p.y);
          fctx.rotate(p.rot);
          fctx.globalAlpha = Math.max(0, p.life);
          fctx.fillStyle = p.color;
          fctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r);
          fctx.restore();
        } else {
          fctx.save();
          fctx.globalAlpha = Math.max(0, p.life);
          fctx.fillStyle = p.color;
          fctx.beginPath();
          fctx.arc(p.x, p.y, p.r * 0.65, 0, Math.PI * 2);
          fctx.fill();
          fctx.restore();
        }
      }

      requestAnimationFrame(() => this.loop());
    }
  }

  /* =========================================================
     4. DOM REFERENCES
     ========================================================= */
  const els = {
    magicFlash: document.getElementById('magicFlash'),
    secretResetBtn: document.getElementById('secretResetBtn'),
    musicBtn: document.getElementById('musicBtn'),
    musicOnIcon: document.getElementById('musicOnIcon'),
    musicOffIcon: document.getElementById('musicOffIcon'),
    storyDeck: document.getElementById('storyDeck'),
    slides: Array.from(document.querySelectorAll('.slide')),

    nameForm: document.getElementById('nameForm'),
    nameInput: document.getElementById('nameInput'),
    nameVoiceBtn: document.getElementById('nameVoiceBtn'),
    nameVoiceText: document.getElementById('nameVoiceText'),
    nameFeedback: document.getElementById('nameFeedback'),

    surnameGreeting: document.getElementById('surnameGreeting'),
    surnameForm: document.getElementById('surnameForm'),
    surnameInput: document.getElementById('surnameInput'),
    surnameVoiceBtn: document.getElementById('surnameVoiceBtn'),
    surnameVoiceText: document.getElementById('surnameVoiceText'),
    surnameFeedback: document.getElementById('surnameFeedback'),

    rummageText: document.getElementById('rummageText'),
    rummageStage: document.getElementById('rummageStage'),
    rummageSub: document.getElementById('rummageSub'),

    farewellVisual: document.getElementById('farewellVisual'),
    teaseAura: document.getElementById('teaseAura'),
    farewellTag: document.getElementById('farewellTag'),
    farewellTitle: document.getElementById('farewellTitle'),
    farewellSpeech: document.getElementById('farewellSpeech'),
    surpriseBtn: document.getElementById('surpriseBtn'),
    farewellCue: document.getElementById('farewellCue'),

    downloadPdfBtn: document.getElementById('downloadPdfBtn'),
    downloadStatus: document.getElementById('downloadStatus'),
    directPdfLink: document.getElementById('directPdfLink'),
    unlockPdfModal: document.getElementById('unlockPdfModal'),
    unlockPdfForm: document.getElementById('unlockPdfForm'),
    unlockPdfInput: document.getElementById('unlockPdfInput'),
    unlockPdfFeedback: document.getElementById('unlockPdfFeedback'),
    cancelUnlockBtn: document.getElementById('cancelUnlockBtn')
  };

  const fx = new FairytaleFX();

  /* =========================================================
     5. SLIDE NAVIGATION & CHOREOGRAPHY
     ========================================================= */
  function clearActiveTimers() {
    rummageTimers.forEach((id) => clearTimeout(id));
    rummageTimers = [];
    if (farewellTimerId) {
      clearTimeout(farewellTimerId);
      farewellTimerId = null;
    }
  }

  function goToSlide(slideName, persist = true) {
    clearActiveTimers();
    const target = els.slides.find((s) => s.dataset.slide === slideName);
    if (!target) return;

    els.slides.forEach((s) => {
      if (s === target) {
        s.classList.remove('leaving');
        s.classList.add('active');
        s.scrollTop = 0;
      } else if (s.classList.contains('active')) {
        s.classList.remove('active');
        s.classList.add('leaving');
        setTimeout(() => s.classList.remove('leaving'), 500);
      }
    });

    currentSlide = slideName;
    if (persist && slideName !== 'rummaging') {
      state.slide = slideName;
      saveState();
    }

    if (slideName === 'askSurname') {
      els.surnameGreeting.textContent = `Ах, ${state.displayName}! Имя-то знакомое!`;
    } else if (slideName === 'farewell') {
      setupFarewellSurprise();
    } else if (slideName === 'ticket1') {
      fx.launchFireworksShow(4);
    } else if (slideName === 'finale') {
      fx.launchFireworksShow(6);
    }
  }

  function setRummageLine(txt) {
    els.rummageText.textContent = txt;
    els.rummageText.classList.remove('pop-text');
    void els.rummageText.offsetWidth;
    els.rummageText.classList.add('pop-text');
  }

  function runRummageSequence(attempt) {
    if (isTransitioning) return;
    isTransitioning = true;
    clearActiveTimers();
    goToSlide('rummaging', false);

    const isGold = attempt >= 2;
    const scripts = {
      1: {
        lines: [
          'Так-так… что тут в мешке…',
          'Ой, баночка какая-то…',
          'Достаю!'
        ],
        sub: 'Дед Мороз ищет подарок…',
        next: 'decoy'
      },
      2: {
        lines: [
          'Сейчас поищу получше…',
          'Ого! Что-то золотое блестит!',
          'Вот он, внученька! Достаю!'
        ],
        sub: 'Мешок сияет всё ярче и ярче…',
        next: 'ticket1'
      },
      3: {
        lines: [
          'Посмотрю-ка ещё в мешке…',
          'Точно! Ещё один остался!',
          'Достаю, внученька!'
        ],
        sub: 'Волшебство продолжается!',
        next: 'finale'
      }
    };

    const cfg = scripts[attempt] || scripts[2];
    els.rummageSub.textContent = cfg.sub;
    setRummageLine(cfg.lines[0]);

    // Restart arm + sack CSS animations cleanly
    els.rummageStage.classList.remove('active-dig', 'intense-gold');
    void els.rummageStage.offsetWidth;
    els.rummageStage.classList.add('active-dig');
    if (isGold) els.rummageStage.classList.add('intense-gold');

    sfx.playSackRustle(3.2);

    // Periodic magic bursts shooting out of the sack while Ded Moroz digs!
    fx.burstFromSack(isGold);
    rummageTimers.push(setTimeout(() => fx.burstFromSack(isGold), 700));
    rummageTimers.push(setTimeout(() => {
      setRummageLine(cfg.lines[1]);
      fx.burstFromSack(isGold);
    }, 1150));
    rummageTimers.push(setTimeout(() => fx.burstFromSack(isGold), 1800));
    rummageTimers.push(setTimeout(() => {
      setRummageLine(cfg.lines[2]);
      fx.burstFromSack(true);
    }, 2250));

    // Dramatic warm flash + transition to revealed gift!
    rummageTimers.push(setTimeout(() => {
      fx.triggerFlash();
      if (attempt === 1) {
        sfx.playDecoyPop();
      } else {
        sfx.playGrandFanfare();
      }
    }, 3050));

    rummageTimers.push(setTimeout(() => {
      els.rummageStage.classList.remove('active-dig', 'intense-gold');
      isTransitioning = false;
      goToSlide(cfg.next, true);
    }, 3300));
  }

  function setupFarewellSurprise() {
    farewellSurpriseReady = false;
    els.farewellVisual.classList.remove('surprise-mode');
    els.teaseAura.classList.add('hidden');
    els.surpriseBtn.classList.add('hidden');
    els.farewellTag.textContent = '🎄 С НОВЫМ ГОДОМ! 🎄';
    els.farewellTag.classList.remove('tag-gold');
    els.farewellTitle.textContent = 'Вот и всё, внученька!';
    els.farewellTitle.classList.remove('gold-text');
    els.farewellSpeech.textContent = 'Подарок вручён, мешок пустой… Пора мне дальше в путь!';
    els.farewellCue.textContent = 'Подожди секундочку…';

    farewellTimerId = setTimeout(() => {
      if (currentSlide !== 'farewell') return;
      farewellSurpriseReady = true;
      sfx.playSurpriseJingle();
      fx.burstFromSack(true);
      fx.launchFirework(fx.w * 0.5, fx.h * 0.34);

      els.farewellVisual.classList.add('surprise-mode');
      els.teaseAura.classList.remove('hidden');
      els.farewellTag.textContent = '✨ ПОГОДИ-КА, ВНУЧЕНЬКА! ✨';
      els.farewellTag.classList.add('tag-gold');
      els.farewellTitle.textContent = 'В мешке ещё что-то шуршит!';
      els.farewellTitle.classList.add('gold-text');
      els.farewellSpeech.textContent = 'Ой! Мешок подпрыгивает — там ещё подарок остался!';
      els.surpriseBtn.classList.remove('hidden');
      els.surpriseBtn.classList.add('mega-pulse');
      els.farewellCue.textContent = 'Нажми на кнопку или на экран!';
    }, 3400);
  }

  /* =========================================================
     6. VOICE INPUT (iOS Safari-safe Web Speech API ru-RU + Dictation fallback)
     ========================================================= */
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let activeRecognizer = null;
  let voiceSilenceTimer = null;
  let voiceHandled = false;

  function stopVoiceIfActive() {
    if (voiceSilenceTimer) {
      clearTimeout(voiceSilenceTimer);
      voiceSilenceTimer = null;
    }
    if (activeRecognizer) {
      try { activeRecognizer.stop(); } catch (_) {}
    }
  }

  function startVoiceFor(mode) {
    const isName = mode === 'name';
    const btn = isName ? els.nameVoiceBtn : els.surnameVoiceBtn;
    const label = isName ? els.nameVoiceText : els.surnameVoiceText;
    const input = isName ? els.nameInput : els.surnameInput;
    const fb = isName ? els.nameFeedback : els.surnameFeedback;

    // If already listening -> stop and submit whatever was heard!
    if (activeRecognizer) {
      stopVoiceIfActive();
      return;
    }

    if (!SpeechRecognition) {
      fb.classList.remove('is-success');
      fb.textContent = 'Нажми микрофон 🎙 на клавиатуре внизу или напиши буквами!';
      input.focus();
      return;
    }

    // IMPORTANT on iOS Safari: release AudioContext BEFORE starting SpeechRecognition
    // and do NOT play WebAudio tap SFX right before rec.start()!
    sfx.pauseForVoice();
    voiceHandled = false;

    const rec = new SpeechRecognition();
    rec.lang = 'ru-RU';
    rec.continuous = false;
    // interimResults = true is CRITICAL on iOS Safari (with false, iOS often never fires onresult!)
    rec.interimResults = true;
    rec.maxAlternatives = 3;
    activeRecognizer = rec;

    let latestTranscript = '';

    btn.classList.add('listening');
    label.textContent = 'Слушаю… (жми, если сказала)';
    fb.classList.remove('is-success');
    fb.textContent = isName ? 'Говори своё имя вслух…' : 'Говори свою фамилию вслух…';

    const finishWithTranscript = (text) => {
      if (voiceHandled) return;
      const cleanTxt = (text || '').trim();
      if (!cleanTxt) return;
      voiceHandled = true;
      if (voiceSilenceTimer) { clearTimeout(voiceSilenceTimer); voiceSilenceTimer = null; }
      try { rec.stop(); } catch (_) {}
      input.value = cleanTxt;
      fb.classList.add('is-success');
      fb.textContent = `Услышал: «${cleanTxt}»`;
      setTimeout(() => {
        if (isName) handleNameSubmit();
        else handleSurnameSubmit();
      }, 360);
    };

    rec.onresult = (event) => {
      let combined = '';
      let hasFinal = false;
      for (let i = 0; i < event.results.length; i++) {
        combined += event.results[i][0].transcript + ' ';
        if (event.results[i].isFinal) hasFinal = true;
      }
      latestTranscript = combined.trim();
      if (!latestTranscript) return;

      input.value = latestTranscript;
      fb.classList.add('is-success');
      fb.textContent = `Слышу: «${latestTranscript}»`;

      // Instant match for name!
      if (isName && matchNameVariant(latestTranscript)) {
        finishWithTranscript(latestTranscript);
        return;
      }

      if (hasFinal) {
        finishWithTranscript(latestTranscript);
        return;
      }

      // Auto-accept after 1.1s pause in speech (great UX on iOS!)
      if (voiceSilenceTimer) clearTimeout(voiceSilenceTimer);
      voiceSilenceTimer = setTimeout(() => {
        finishWithTranscript(latestTranscript);
      }, 1100);
    };

    rec.onerror = (err) => {
      const code = err && err.error ? err.error : '';
      fb.classList.remove('is-success');
      if (code === 'not-allowed' || code === 'service-not-allowed') {
        fb.textContent = 'Разреши микрофон или нажми 🎙 на клавиатуре внизу!';
        input.focus();
      } else if (code === 'no-speech') {
        fb.textContent = 'Не услышал голоса — нажми ещё раз и скажи громче!';
      } else {
        fb.textContent = 'Нажми микрофон 🎙 на клавиатуре внизу или напиши буквами!';
        input.focus();
      }
    };

    rec.onend = () => {
      if (voiceSilenceTimer) { clearTimeout(voiceSilenceTimer); voiceSilenceTimer = null; }
      activeRecognizer = null;
      btn.classList.remove('listening');
      label.textContent = 'Сказать голосом';
      sfx.resumeAfterVoice();
      if (!voiceHandled && latestTranscript) {
        finishWithTranscript(latestTranscript);
      }
    };

    try {
      rec.start();
    } catch (_) {
      activeRecognizer = null;
      btn.classList.remove('listening');
      label.textContent = 'Сказать голосом';
      sfx.resumeAfterVoice();
      fb.classList.remove('is-success');
      fb.textContent = 'Нажми микрофон 🎙 на клавиатуре внизу или напиши буквами!';
      input.focus();
    }
  }

  function matchNameVariant(rawText) {
    const clean = rawText
      .toLowerCase()
      .replace(/ё/g, 'е')
      .replace(/[^а-яa-z\s-]/g, ' ')
      .trim();
    const words = clean.split(/\s+/).filter(Boolean);
    for (const w of words) {
      if (VALID_NAME_TOKENS.includes(w)) {
        return w.charAt(0).toUpperCase() + w.slice(1);
      }
    }
    return null;
  }

  function handleNameSubmit(e) {
    if (e) e.preventDefault();
    sfx.playTap();
    const val = els.nameInput.value.trim();
    if (!val) {
      els.nameFeedback.classList.remove('is-success');
      els.nameFeedback.textContent = 'Напиши или скажи своё имя, внученька!';
      return;
    }

    const matched = matchNameVariant(val);
    if (!matched) {
      els.nameFeedback.classList.remove('is-success');
      els.nameFeedback.textContent = 'Хм, что-то не узнаю… Попробуй ещё разок, внученька!';
      return;
    }

    state.displayName = matched;
    saveState();
    sfx.playSleighBells();
    els.nameFeedback.classList.add('is-success');
    els.nameFeedback.textContent = `Здравствуй, ${matched}!`;
    fx.burstTap(fx.w / 2, fx.h * 0.45);
    setTimeout(() => goToSlide('askSurname', true), 450);
  }

  async function handleSurnameSubmit(e) {
    if (e) e.preventDefault();
    sfx.playTap();
    const val = els.surnameInput.value.trim();
    if (!val) {
      els.surnameFeedback.classList.remove('is-success');
      els.surnameFeedback.textContent = 'Напиши или скажи свою фамилию, внученька!';
      return;
    }

    els.surnameFeedback.classList.remove('is-success');
    els.surnameFeedback.textContent = 'Проверяю свой волшебный список…';

    try {
      const ok = await tryDecryptTicketsWithText(val);
      if (!ok) {
        els.surnameFeedback.textContent = 'Ой, с такой фамилией в списке нет… Проверь ещё разок, внученька!';
        return;
      }

      sfx.playGrandFanfare();
      els.surnameFeedback.classList.add('is-success');
      els.surnameFeedback.textContent = 'Вот ты где в моём списке, внученька!';
      fx.burstTap(fx.w / 2, fx.h * 0.45);
      setTimeout(() => goToSlide('sackIntro', true), 520);
    } catch (_) {
      els.surnameFeedback.textContent = 'Не получилось проверить — попробуй ещё раз.';
    }
  }

  /* =========================================================
     7. INTERACTIVE TAP-TO-TURN-PAGE & EVENTS
     ========================================================= */
  function updateMusicUI() {
    els.musicOnIcon.classList.toggle('hidden', !state.musicEnabled);
    els.musicOffIcon.classList.toggle('hidden', state.musicEnabled);
  }

  function executeAction(action) {
    if (action === 'go-askName') {
      sfx.playPageTurn();
      goToSlide('askName', true);
    } else if (action === 'go-farewell') {
      sfx.playPageTurn();
      goToSlide('farewell', true);
    } else if (action === 'rummage1') {
      sfx.playTap();
      runRummageSequence(1);
    } else if (action === 'rummage2') {
      sfx.playTap();
      runRummageSequence(2);
    } else if (action === 'rummage3') {
      sfx.playTap();
      runRummageSequence(3);
    }
  }

  // Every tap creates cozy golden sparkles where Mom touched!
  // (Skip starting AudioContext when tapping the Voice button so iOS microphone stays free!)
  document.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('.voice-mega-btn')) {
      sfx.startIfEnabled();
    }
    fx.burstTap(e.clientX, e.clientY);
  }, { passive: true });

  // Tap anywhere on story slides (or press the big button!) to flip to the next slide
  els.storyDeck.addEventListener('click', (e) => {
    if (isTransitioning) return;

    const btn = e.target.closest('[data-action]');
    if (btn) {
      e.stopPropagation();
      executeAction(btn.dataset.action);
      return;
    }

    // Ignore taps inside inputs, forms, or explicit action buttons
    if (e.target.closest('input, form, button')) return;

    const activeSlide = els.slides.find((s) => s.classList.contains('active'));
    if (!activeSlide) return;

    if (activeSlide.dataset.tapNext) {
      sfx.playPageTurn();
      goToSlide(activeSlide.dataset.tapNext, true);
    } else if (activeSlide.dataset.tapAction) {
      executeAction(activeSlide.dataset.tapAction);
    } else if (activeSlide.dataset.slide === 'farewell' && farewellSurpriseReady) {
      executeAction('rummage3');
    }
  });

  els.nameForm.addEventListener('submit', handleNameSubmit);
  els.surnameForm.addEventListener('submit', handleSurnameSubmit);
  els.nameVoiceBtn.addEventListener('click', () => startVoiceFor('name'));
  els.surnameVoiceBtn.addEventListener('click', () => startVoiceFor('surname'));
  els.downloadPdfBtn.addEventListener('click', triggerPdfDownload);

  els.musicBtn.addEventListener('click', () => {
    state.musicEnabled = !state.musicEnabled;
    saveState();
    updateMusicUI();
    sfx.setEnabled(state.musicEnabled);
    sfx.vibrate(14);
  });

  els.secretResetBtn.addEventListener('click', () => {
    clearActiveTimers();
    isTransitioning = false;
    els.secretResetBtn.classList.remove('reset-pulse');
    void els.secretResetBtn.offsetWidth;
    els.secretResetBtn.classList.add('reset-pulse');
    setTimeout(() => els.secretResetBtn.classList.remove('reset-pulse'), 650);

    state.slide = 'welcome';
    state.displayName = 'Лена';
    decryptedPdfBlob = null;
    if (decryptedPdfUrl) {
      try { URL.revokeObjectURL(decryptedPdfUrl); } catch (_) {}
      decryptedPdfUrl = null;
    }
    if (els.downloadStatus) els.downloadStatus.classList.add('hidden');
    if (els.directPdfLink) els.directPdfLink.classList.add('hidden');
    try { sessionStorage.removeItem('skazka_k'); } catch (_) {}
    saveState();

    els.nameInput.value = '';
    els.nameFeedback.textContent = '';
    els.surnameInput.value = '';
    els.surnameFeedback.textContent = '';
    els.unlockPdfModal.classList.add('hidden');

    sfx.playSleighBells();
    goToSlide('welcome', true);
  });

  els.unlockPdfForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    sfx.playTap();
    const val = els.unlockPdfInput.value.trim();
    if (!val) {
      els.unlockPdfFeedback.textContent = 'Напиши фамилию, внученька!';
      return;
    }
    els.unlockPdfFeedback.textContent = 'Открываю билеты…';
    const ok = await tryDecryptTicketsWithText(val);
    if (!ok) {
      els.unlockPdfFeedback.textContent = 'Фамилия не подошла — попробуй ещё разок!';
      return;
    }
    els.unlockPdfModal.classList.add('hidden');
    // Don't call navigator.share after await (iOS expires user gesture); let Mom tap the big button directly!
    showDownloadStatus('Билеты готовы! Нажми на золотую кнопку выше, чтобы сохранить PDF:', true);
    sfx.playGrandFanfare();
    fx.launchFireworksShow(3);
  });

  els.cancelUnlockBtn.addEventListener('click', () => {
    sfx.playTap();
    els.unlockPdfModal.classList.add('hidden');
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) sfx.setEnabled(false);
    else if (state.musicEnabled) sfx.setEnabled(true);
  });

  // Preload all classic artwork
  ['assets/santa_classic.jpg', 'assets/santa_sack.jpg', 'assets/decoy_borscht.jpg', 'assets/ticket_piknik.jpg']
    .forEach((src) => { const i = new Image(); i.src = src; });

  updateMusicUI();
  restorePdfFromSession();

  // Restore saved slide (except transient rummaging slide)
  const validSlides = new Set(['welcome', 'askName', 'askSurname', 'sackIntro', 'decoy', 'ticket1', 'farewell', 'finale']);
  const startSlide = validSlides.has(state.slide) ? state.slide : 'welcome';
  goToSlide(startSlide, false);
})();
