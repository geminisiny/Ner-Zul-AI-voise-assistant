(() => {
  'use strict';

  /* =========================================================
     1. STATE & CRYPTOGRAPHIC PDF UNLOCK (AES-256-GCM)
     ========================================================= */
  const STORAGE_KEY = 'santa_mom_piknik_2027_v1';

  // Accepted Russian variants of "Елена / Лена"
  const VALID_NAME_TOKENS = [
    'лена', 'елена', 'леночка', 'ленуся', 'ленуля', 'ленок',
    'ленчик', 'ленуська', 'еленка', 'ленулька', 'алёна', 'алена', 'алёнка', 'аленка'
  ];

  // Progress stages:
  // 0 = fresh (will pull funny borscht jar decoy)
  // 1 = decoy pulled (will pull Ticket 1 - Seat 32)
  // 2 = Ticket 1 claimed (waiting ~4.5s for secret bottom-of-sack bonus!)
  // 3 = Secret bonus ready (will pull Ticket 2 - Seat 33)
  // 4 = Both tickets collected -> "Получить подарок (PDF)" ready!
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        return {
          verified: Boolean(p.verified),
          displayName: typeof p.displayName === 'string' ? p.displayName : 'внученька',
          stage: Number.isInteger(p.stage) ? Math.max(0, Math.min(4, p.stage)) : 0,
          musicEnabled: p.musicEnabled !== false
        };
      }
    } catch (_) {}
    return {
      verified: false,
      displayName: 'внученька',
      stage: 0,
      musicEnabled: true
    };
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  const state = loadState();
  let gateStep = 1; // 1 = asking name, 2 = asking surname
  let isRummaging = false;
  let bonusTimerId = null;
  let decryptedPdfBlob = null;
  let activeRevealType = null; // 'decoy' | 'ticket1' | 'ticket2' | 'inspect1' | 'inspect2'

  // Extract clean surname candidates (handles full spoken phrases as well)
  function extractSurnameCandidates(rawText) {
    const clean = rawText
      .toLowerCase()
      .replace(/ё/g, 'е')
      .replace(/[^а-яa-z\s-]/g, ' ')
      .trim();
    if (!clean) return [];
    const words = clean.split(/\s+/).filter(Boolean);
    const candidates = new Set([clean]);
    words.forEach((w) => candidates.add(w));
    return Array.from(candidates);
  }

  async function tryDecryptTicketsWithText(rawInput) {
    const candidates = extractSurnameCandidates(rawInput);
    if (candidates.length === 0) return false;

    const resp = await fetch('assets/tickets.enc', { cache: 'no-store' });
    if (!resp.ok) throw new Error('Не удалось загрузить файл подарка');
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
        try {
          sessionStorage.setItem('piknik_k', candidate);
        } catch (_) {}
        return true;
      } catch (_) {
        // Wrong passphrase -> GCM auth tag fails cleanly
      }
    }
    return false;
  }

  async function restorePdfFromSessionIfPossible() {
    try {
      const k = sessionStorage.getItem('piknik_k');
      if (k && !decryptedPdfBlob) {
        await tryDecryptTicketsWithText(k);
      }
    } catch (_) {}
  }

  function triggerPdfDownload() {
    if (!decryptedPdfBlob) {
      els.unlockPdfInput.value = '';
      els.unlockPdfFeedback.textContent = '';
      els.unlockPdfModal.classList.remove('hidden');
      setTimeout(() => els.unlockPdfInput.focus(), 120);
      return;
    }

    sfx.playCelebration();
    const url = URL.createObjectURL(decryptedPdfBlob);
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

    if (isIOS) {
      // On iPhone Safari, opening the PDF blob in a new tab lets Mom view both tickets immediately
      // and tap Share -> Save to Files!
      const win = window.open(url, '_blank');
      if (!win) {
        window.location.href = url;
      }
    } else {
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Билеты_Пикник_30_апреля_2027.pdf';
      document.body.appendChild(a);
      a.click();
      a.remove();
    }

    setTimeout(() => URL.revokeObjectURL(url), 60000);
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
      this.isDucked = false;
      this.iosLabel = document.getElementById('iosHapticLabel');

      this.N = {
        C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, Ab3: 207.65, A3: 220.00, B3: 246.94,
        C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
        C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00, B5: 987.77,
        C6: 1046.50, D6: 1174.66, E6: 1318.51, G6: 1567.98
      };

      // Classic cozy Russian New Year music-box + warm piano arrangement
      this.BEAT = 0.48;
      this.score = [
        // В ле-су ро-ди-лась ё-лоч-ка
        { d: 0.78, m: 'G4', b: ['C3', 'G3', 'E4'] },
        { d: 0.88, m: 'E5' },
        { d: 0.76, m: 'E5' },
        { d: 0.82, m: 'D5', b: ['G3', 'B3', 'F4'] },
        { d: 0.82, m: 'E5', b: ['C3', 'G3', 'E4'] },
        { d: 0.90, m: 'C5' },
        { d: 0.78, m: 'G4', b: ['G3', 'D4'] },
        { d: 1.24, m: 'G4' },

        // В ле-су о-на рос-ла
        { d: 0.78, m: 'G4', b: ['C3', 'G3', 'E4'] },
        { d: 0.88, m: 'E5' },
        { d: 0.76, m: 'E5' },
        { d: 0.86, m: 'F5', b: ['F3', 'C4', 'A4'] },
        { d: 0.86, m: 'D5', b: ['G3', 'D4', 'B4'] },
        { d: 1.75, m: 'G5', b: ['G3', 'B3', 'D4'] },

        // Зи-мой и ле-том строй-на-я
        { d: 0.78, m: 'G5', b: ['F3', 'C4', 'A4'] },
        { d: 0.92, m: 'A5' },
        { d: 0.78, m: 'A5' },
        { d: 0.86, m: 'F5', b: ['D3', 'A3', 'F4'] },
        { d: 0.78, m: 'F5' },
        { d: 0.86, m: 'E5', b: ['C3', 'G3', 'E4'] },
        { d: 0.82, m: 'D5', b: ['G3', 'D4', 'F4'] },
        { d: 1.18, m: 'C5', b: ['A3', 'E4', 'C5'] },

        // Зе-лё-на-я бы-ла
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

      // Gentle cozy music-box hall echo
      const delay = this.ctx.createDelay(1.0);
      delay.delayTime.value = 0.34;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1600;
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

    playMusicBoxNote(freq, t, dur) {
      // Classic cozy music-box tine (pure sine + tiny bell overtone)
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
        if (ev.m && this.N[ev.m]) {
          this.playMusicBoxNote(this.N[ev.m], t, Math.max(1.1, durSec * 1.8));
        }

        this.nextTime += durSec;
        this.eventIdx = (this.eventIdx + 1) % this.score.length;
      }
    }

    // ---- Tactile Haptics + Cozy Sack Rustle & Sleigh Bells SFX ----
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
      this.sfxTone(680, now, 0.06, 'triangle', 0.065, 920);
    }

    playSleighBells() {
      if (!state.musicEnabled) return;
      if (!this.ctx) this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      // Sparkling high metallic sleigh-bell shimmer!
      const bellFreqs = [2093, 2637, 3136, 3520, 4186];
      bellFreqs.forEach((f, i) => {
        this.sfxTone(f, now + i * 0.045, 0.24, 'sine', 0.04);
      });
    }

    playSackRustle(durationSec = 2.9) {
      this.vibrate([18, 90, 18, 90, 22]);
      if (!state.musicEnabled) return;
      if (!this.ctx) this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;

      // Soft velvet cloth rustling (bandpass filtered white noise with hand-movement bursts!)
      try {
        const sr = this.ctx.sampleRate;
        const buf = this.ctx.createBuffer(1, Math.floor(sr * durationSec), sr);
        const data = buf.getChannelData(0);
        for (let i = 0; i < data.length; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        const src = this.ctx.createBufferSource();
        src.buffer = buf;

        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.Q.value = 1.8;
        bp.frequency.setValueAtTime(650, now);

        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);

        // 5 playful rummaging pulses
        for (let k = 0; k < 5; k++) {
          const t0 = now + k * 0.54;
          bp.frequency.setValueAtTime(520 + (k % 2) * 320, t0);
          g.gain.linearRampToValueAtTime(0.075, t0 + 0.14);
          g.gain.linearRampToValueAtTime(0.012, t0 + 0.44);
        }
        g.gain.linearRampToValueAtTime(0.0001, now + durationSec);

        src.connect(bp);
        bp.connect(g);
        g.connect(this.ctx.destination);
        src.start(now);
        src.stop(now + durationSec + 0.05);
      } catch (_) {}

      // Add cozy sleigh bells mid-rummage!
      setTimeout(() => this.playSleighBells(), 950);
      setTimeout(() => this.playSleighBells(), 2050);
    }

    playDecoyPop() {
      this.vibrate([20, 40, 20]);
      if (!state.musicEnabled || !this.ctx) return;
      const now = this.ctx.currentTime;
      // Funny bouncy "oops!" boing-chime
      this.sfxTone(330, now, 0.16, 'triangle', 0.09, 520);
      this.sfxTone(493.88, now + 0.12, 0.25, 'sine', 0.075, 392);
    }

    playTicketReveal() {
      this.vibrate([25, 50, 25, 50, 65]);
      if (!state.musicEnabled || !this.ctx) return;
      const now = this.ctx.currentTime;
      const arp = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
      arp.forEach((f, i) => {
        this.sfxTone(f, now + i * 0.075, 0.85, 'sine', 0.085);
        this.sfxTone(f * 2, now + i * 0.075 + 0.015, 0.4, 'triangle', 0.025);
      });
      this.playSleighBells();
    }

    playBonusTease() {
      this.vibrate([20, 60, 30]);
      this.playSleighBells();
      if (!state.musicEnabled || !this.ctx) return;
      const now = this.ctx.currentTime;
      [659.25, 783.99, 1046.5].forEach((f, i) => {
        this.sfxTone(f, now + i * 0.08, 0.55, 'sine', 0.075);
      });
    }

    playCelebration() {
      this.vibrate([25, 40, 45]);
      if (!state.musicEnabled || !this.ctx) return;
      const now = this.ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        this.sfxTone(f, now + i * 0.06, 0.9, 'triangle', 0.08);
      });
      this.playSleighBells();
    }
  }

  const sfx = new ClassicYolochkaAudio();

  /* =========================================================
     3. DOM ELEMENTS
     ========================================================= */
  const els = {
    snowCanvas: document.getElementById('snowCanvas'),
    secretResetBtn: document.getElementById('secretResetBtn'),
    musicBtn: document.getElementById('musicBtn'),
    musicOnIcon: document.getElementById('musicOnIcon'),
    musicOffIcon: document.getElementById('musicOffIcon'),

    gateScreen: document.getElementById('gateScreen'),
    gateStepLabel: document.getElementById('gateStepLabel'),
    gateQuestion: document.getElementById('gateQuestion'),
    gateSubtext: document.getElementById('gateSubtext'),
    gateForm: document.getElementById('gateForm'),
    gateInput: document.getElementById('gateInput'),
    voiceBtn: document.getElementById('voiceBtn'),
    voiceBtnText: document.getElementById('voiceBtnText'),
    gateFeedback: document.getElementById('gateFeedback'),
    gateSubmitText: document.getElementById('gateSubmitText'),

    sackScreen: document.getElementById('sackScreen'),
    santaSpeech: document.getElementById('santaSpeech'),
    rummageBubble: document.getElementById('rummageBubble'),
    sackTouchArea: document.getElementById('sackTouchArea'),
    sackMitten: document.getElementById('sackMitten'),
    sackImg: document.getElementById('sackImg'),
    sackHint: document.getElementById('sackHint'),
    ticketsTray: document.getElementById('ticketsTray'),
    actionBtn: document.getElementById('actionBtn'),
    actionBtnLabel: document.getElementById('actionBtnLabel'),
    actionBtnSub: document.getElementById('actionBtnSub'),

    revealModal: document.getElementById('revealModal'),
    revealCanvas: document.getElementById('revealCanvas'),
    revealBadge: document.getElementById('revealBadge'),
    revealImg: document.getElementById('revealImg'),
    revealTitle: document.getElementById('revealTitle'),
    ticketMetaBox: document.getElementById('ticketMetaBox'),
    ticketSeatText: document.getElementById('ticketSeatText'),
    revealQuote: document.getElementById('revealQuote'),
    revealCloseBtn: document.getElementById('revealCloseBtn'),
    revealCloseText: document.getElementById('revealCloseText'),

    unlockPdfModal: document.getElementById('unlockPdfModal'),
    unlockPdfForm: document.getElementById('unlockPdfForm'),
    unlockPdfInput: document.getElementById('unlockPdfInput'),
    unlockPdfFeedback: document.getElementById('unlockPdfFeedback'),
    cancelUnlockBtn: document.getElementById('cancelUnlockBtn')
  };

  /* =========================================================
     4. COZY SNOWFALL & WARM GOLDEN FAIRY-LIGHT BOKEH
     ========================================================= */
  function initSnowCanvas() {
    const c = els.snowCanvas;
    const ctx = c.getContext('2d');
    let w = 0, h = 0;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      c.width = w * dpr;
      c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    const flakes = Array.from({ length: 65 }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: i < 45 ? Math.random() * 1.8 + 0.7 : Math.random() * 2.5 + 1.8,
      vy: i < 45 ? Math.random() * 0.55 + 0.25 : Math.random() * 0.85 + 0.45,
      vx: (Math.random() - 0.5) * 0.35,
      d: Math.random() * Math.PI * 2,
      a: Math.random() * 0.45 + 0.22
    }));

    const bokeh = Array.from({ length: 14 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h * 0.6,
      r: Math.random() * 18 + 8,
      p: Math.random() * Math.PI * 2
    }));

    function loop() {
      ctx.clearRect(0, 0, w, h);

      // Soft golden New Year fairy-lights bokeh
      for (const b of bokeh) {
        b.p += 0.015;
        const a = 0.04 + 0.06 * (0.5 + 0.5 * Math.sin(b.p));
        ctx.fillStyle = `rgba(255, 214, 126, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(b.x % w, b.y % h, b.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Snowflakes
      for (const f of flakes) {
        f.d += 0.016;
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.d) * 0.3;
        if (f.y > h + 8) { f.y = -8; f.x = Math.random() * w; }
        if (f.x < -8) f.x = w + 8;
        if (f.x > w + 8) f.x = -8;
        ctx.fillStyle = `rgba(232, 245, 255, ${f.a.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }

      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  /* =========================================================
     5. VOICE INPUT (Web Speech API - ru-RU) + GATE LOGIC
     ========================================================= */
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let activeRecognizer = null;

  function startVoiceRecognition() {
    sfx.playTap();
    if (!SpeechRecognition) {
      els.gateFeedback.classList.remove('is-success');
      els.gateFeedback.textContent = 'Голосовой ввод не поддерживается этим браузером — просто напиши текстом!';
      return;
    }

    if (activeRecognizer) {
      try { activeRecognizer.stop(); } catch (_) {}
      return;
    }

    const rec = new SpeechRecognition();
    rec.lang = 'ru-RU';
    rec.interimResults = false;
    rec.maxAlternatives = 3;
    activeRecognizer = rec;

    els.voiceBtn.classList.add('listening');
    els.voiceBtnText.textContent = 'Слушаю…';
    els.gateFeedback.classList.remove('is-success');
    els.gateFeedback.textContent = gateStep === 1 ? 'Скажи своё имя вслух…' : 'Скажи свою фамилию вслух…';

    rec.onresult = (event) => {
      const transcript = event.results[0][0].transcript.trim();
      els.gateInput.value = transcript;
      els.gateFeedback.textContent = `Услышал: «${transcript}»`;
      setTimeout(() => handleGateSubmit(), 380);
    };

    rec.onerror = (err) => {
      els.gateFeedback.classList.remove('is-success');
      els.gateFeedback.textContent = err.error === 'not-allowed'
        ? 'Нет доступа к микрофону — просто напиши ответ вручную.'
        : 'Не расслышал, внученька — попробуй ещё раз или напиши вручную.';
    };

    rec.onend = () => {
      activeRecognizer = null;
      els.voiceBtn.classList.remove('listening');
      els.voiceBtnText.textContent = 'Голосом';
    };

    try {
      rec.start();
    } catch (_) {
      activeRecognizer = null;
      els.voiceBtn.classList.remove('listening');
      els.voiceBtnText.textContent = 'Голосом';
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

  async function handleGateSubmit(e) {
    if (e) e.preventDefault();
    sfx.playTap();

    const val = els.gateInput.value.trim();
    if (!val) {
      els.gateFeedback.classList.remove('is-success');
      els.gateFeedback.textContent = gateStep === 1
        ? 'Назови или напиши своё имя, внученька!'
        : 'Назови или напиши свою фамилию, внученька!';
      return;
    }

    if (gateStep === 1) {
      const matched = matchNameVariant(val);
      if (!matched) {
        els.gateFeedback.classList.remove('is-success');
        els.gateFeedback.textContent = 'Хм, что-то не узнаю это имя… Попробуй ещё разок, внученька!';
        return;
      }

      state.displayName = matched;
      gateStep = 2;
      els.gateInput.value = '';
      els.gateInput.placeholder = 'Напиши свою фамилию...';
      els.gateStepLabel.textContent = 'Знакомство • Шаг 2 из 2';
      els.gateQuestion.textContent = `Ах, ${matched}! Имя-то знакомое!`;
      els.gateSubtext.textContent = 'А какая у тебя фамилия, внученька? Чтобы мне, старому, точно не ошибиться!';
      els.gateSubmitText.textContent = 'Подтвердить фамилию';
      els.gateFeedback.classList.add('is-success');
      els.gateFeedback.textContent = 'Ещё один вопросик — и открываем мешок!';
      sfx.playSleighBells();
      return;
    }

    // Step 2: Cryptographically verify surname by decrypting tickets.enc!
    els.gateFeedback.classList.remove('is-success');
    els.gateFeedback.textContent = 'Проверяю свой волшебный список…';

    try {
      const ok = await tryDecryptTicketsWithText(val);
      if (!ok) {
        els.gateFeedback.textContent = 'Ой, с такой фамилией в моём списке подарка нет… Проверь ещё разок, внученька!';
        return;
      }

      state.verified = true;
      saveState();
      sfx.playCelebration();
      els.gateFeedback.classList.add('is-success');
      els.gateFeedback.textContent = `Вот ты где в моём списке, внученька! Открываю мешок…`;

      setTimeout(() => {
        showSackScreen();
      }, 650);
    } catch (_) {
      els.gateFeedback.textContent = 'Что-то помешало проверить список — попробуй ещё раз.';
    }
  }

  /* =========================================================
     6. SACK RUMMAGING CHOREOGRAPHY & REVEAL
     ========================================================= */
  let revealAnimId = null;

  function startRevealSnow(isGold) {
    const c = els.revealCanvas;
    const ctx = c.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    c.width = w * dpr;
    c.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const sparks = Array.from({ length: isGold ? 54 : 30 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 3.2 + 1.2,
      vy: isGold ? -(Math.random() * 0.9 + 0.35) : (Math.random() * 0.7 + 0.3),
      vx: (Math.random() - 0.5) * 0.6,
      p: Math.random() * 6.28,
      gold: isGold || Math.random() < 0.45
    }));

    function loop() {
      ctx.clearRect(0, 0, w, h);
      for (const s of sparks) {
        s.p += 0.04;
        s.y += s.vy;
        s.x += s.vx + Math.sin(s.p) * 0.35;
        if (s.y < -12) { s.y = h + 12; s.x = Math.random() * w; }
        if (s.y > h + 12) { s.y = -12; s.x = Math.random() * w; }
        const a = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(s.p));
        ctx.fillStyle = s.gold ? `rgba(255, 224, 132, ${a.toFixed(2)})` : `rgba(232, 246, 255, ${a.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      revealAnimId = requestAnimationFrame(loop);
    }

    if (revealAnimId) cancelAnimationFrame(revealAnimId);
    revealAnimId = requestAnimationFrame(loop);
  }

  function showReveal(type) {
    activeRevealType = type;
    const isTicket = type !== 'decoy';
    els.revealModal.classList.remove('hidden', 'closing', 'theme-gold');
    if (isTicket) els.revealModal.classList.add('theme-gold');

    if (type === 'decoy') {
      els.revealBadge.textContent = '😂 ОЙ, НЕ ТО СХВАТИЛ!';
      els.revealImg.src = 'assets/decoy_borscht.jpg';
      els.revealImg.alt = 'Заправка для борща';
      els.revealTitle.textContent = 'Заправка для борща';
      els.ticketMetaBox.classList.add('hidden');
      els.revealQuote.textContent =
        '«Ой-ой, внученька, не то вытащил! Это ж баночка на хозяйство припасена была! 😂 Дай-ка я поглубже в мешок залезу — настоящий подарок точно там!»';
      els.revealCloseText.textContent = 'Поискать ещё разок!';
      sfx.playDecoyPop();
    } else if (type === 'ticket1' || type === 'inspect1') {
      els.revealBadge.textContent = '🎄 ПОДАРОК ИЗ МЕШКА • БИЛЕТ №1 🎄';
      els.revealImg.src = 'assets/ticket_piknik.jpg';
      els.revealImg.alt = 'Билет на концерт группы Пикник';
      els.revealTitle.textContent = 'Билет на группу «Пикник»!';
      els.ticketMetaBox.classList.remove('hidden');
      els.ticketSeatText.textContent = 'Сектор 2 • Ряд 10 • Место 32';
      els.revealQuote.textContent =
        '«Вот он, внученька — твой главный новогодний подарок! Билет на концерт легендарной группы «Пикник»! С Новым годом!»';
      els.revealCloseText.textContent = type === 'ticket1' ? 'Ура, забираю!' : 'Закрыть';
      if (type === 'ticket1') sfx.playTicketReveal();
    } else if (type === 'ticket2' || type === 'inspect2') {
      els.revealBadge.textContent = '✨ СЮРПРИЗ СО ДНА МЕШКА • БИЛЕТ №2 ✨';
      els.revealImg.src = 'assets/ticket_piknik.jpg';
      els.revealImg.alt = 'Второй билет на концерт группы Пикник';
      els.revealTitle.textContent = 'И второй билет на «Пикник»!';
      els.ticketMetaBox.classList.remove('hidden');
      els.ticketSeatText.textContent = 'Сектор 2 • Ряд 10 • Место 33 (рядышком!)';
      els.revealQuote.textContent =
        '«Чуть на самом дне не забыл, внученька! Не идти же на такой концерт одной — вот второй билет рядышком! С Новым годом!»';
      els.revealCloseText.textContent = type === 'ticket2' ? 'Ура, забираю оба!' : 'Закрыть';
      if (type === 'ticket2') sfx.playTicketReveal();
    }

    startRevealSnow(isTicket);
  }

  function flyTicketToSlot(slotIndex, onDone) {
    const startRect = els.revealImg.getBoundingClientRect();
    const targetSlot = els.ticketsTray.querySelector(`.ticket-slot[data-slot="${slotIndex}"]`);
    if (!targetSlot || startRect.width === 0) {
      onDone(null);
      return;
    }
    const endRect = targetSlot.getBoundingClientRect();
    const endSize = 46;
    const startX = startRect.left + startRect.width / 2;
    const startY = startRect.top + startRect.height / 2;
    const endX = endRect.left + 10 + endSize / 2;
    const endY = endRect.top + endRect.height / 2;
    const ctrlX = (startX + endX) / 2 + (endX < startX ? -40 : 40);
    const ctrlY = Math.min(startY, endY) - 38;

    const flyer = document.createElement('div');
    flyer.className = 'flying-ticket';
    flyer.style.left = `${startRect.left}px`;
    flyer.style.top = `${startRect.top}px`;
    flyer.style.width = `${startRect.width}px`;
    flyer.style.height = `${startRect.height}px`;
    flyer.innerHTML = `<img src="assets/ticket_piknik.jpg" alt="" />`;
    document.body.appendChild(flyer);

    els.revealModal.classList.add('closing');
    if (revealAnimId) {
      cancelAnimationFrame(revealAnimId);
      revealAnimId = null;
    }

    const MS = 640;
    const t0 = performance.now();
    function step(now) {
      const t = Math.min(1, (now - t0) / MS);
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const inv = 1 - e;
      const cx = inv * inv * startX + 2 * inv * e * ctrlX + e * e * endX;
      const cy = inv * inv * startY + 2 * inv * e * ctrlY + e * e * endY;
      const sz = startRect.width + (endSize - startRect.width) * e;

      flyer.style.left = `${cx - sz / 2}px`;
      flyer.style.top = `${cy - sz / 2}px`;
      flyer.style.width = `${sz}px`;
      flyer.style.height = `${sz}px`;
      flyer.style.transform = `rotate(${Math.sin(e * Math.PI) * 12}deg)`;

      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        flyer.remove();
        sfx.playSleighBells();
        onDone(targetSlot);
      }
    }
    requestAnimationFrame(step);
  }

  function closeReveal() {
    sfx.playTap();
    const t = activeRevealType;
    activeRevealType = null;

    if (t === 'ticket1' || t === 'ticket2') {
      const slotIdx = t === 'ticket1' ? 0 : 1;
      flyTicketToSlot(slotIdx, (slotEl) => {
        els.revealModal.classList.add('hidden');
        els.revealModal.classList.remove('closing');

        if (t === 'ticket1') {
          state.stage = 2;
          saveState();
          updateSackUI();
          scheduleSecondTicketTease();
        } else {
          state.stage = 4;
          saveState();
          updateSackUI();
        }

        if (slotEl) {
          slotEl.classList.remove('slot-landed');
          void slotEl.offsetWidth;
          slotEl.classList.add('slot-landed');
          setTimeout(() => slotEl.classList.remove('slot-landed'), 700);
        }
      });
      return;
    }

    els.revealModal.classList.add('hidden');
    els.revealModal.classList.remove('closing');
    if (revealAnimId) {
      cancelAnimationFrame(revealAnimId);
      revealAnimId = null;
    }

    if (t === 'decoy') {
      state.stage = 1;
      saveState();
      updateSackUI();
    }
  }

  function scheduleSecondTicketTease() {
    if (bonusTimerId) clearTimeout(bonusTimerId);
    bonusTimerId = setTimeout(() => {
      bonusTimerId = null;
      if (state.stage !== 2) return;
      state.stage = 3;
      saveState();
      sfx.playBonusTease();
      updateSackUI();

      const toast = document.createElement('div');
      toast.className = 'bonus-toast';
      toast.textContent = '✨ Погоди-ка! На дне мешка ещё что-то шуршит! ✨';
      document.body.appendChild(toast);
      setTimeout(() => toast.remove(), 3900);
    }, 4500);
  }

  function startRummage() {
    if (isRummaging) return;
    if (state.stage === 2) return; // Waiting for the 4.5s surprise reveal!
    if (state.stage === 4) {
      triggerPdfDownload();
      return;
    }

    isRummaging = true;
    sfx.playTap();
    sfx.playSackRustle(2.9);

    els.sackTouchArea.classList.remove('is-teasing');
    els.sackTouchArea.classList.add('is-rummaging');
    els.sackMitten.classList.remove('hidden');
    els.rummageBubble.classList.remove('hidden');
    els.actionBtn.disabled = true;

    const linesByStage = {
      0: ['Залезаю в мешок…', 'Ой, баночка какая-то нащупалась…', 'Ага, вытаскиваю!'],
      1: ['Сейчас поглубже поищу…', 'Шуршит красивый конвертик…', 'Нашёл, внученька!'],
      3: ['Заглядываю на самое донышко…', 'Точно! Ещё один завалился!', 'Вытаскиваю второй!']
    };
    const lines = linesByStage[state.stage] || linesByStage[1];

    els.rummageBubble.textContent = lines[0];
    setTimeout(() => { if (isRummaging) els.rummageBubble.textContent = lines[1]; }, 1050);
    setTimeout(() => { if (isRummaging) els.rummageBubble.textContent = lines[2]; }, 2150);

    setTimeout(() => {
      isRummaging = false;
      els.sackTouchArea.classList.remove('is-rummaging');
      els.sackMitten.classList.add('hidden');
      els.rummageBubble.classList.add('hidden');

      if (state.stage === 0) {
        showReveal('decoy');
      } else if (state.stage === 1) {
        showReveal('ticket1');
      } else if (state.stage === 3) {
        showReveal('ticket2');
      }
    }, 3050);
  }

  /* =========================================================
     7. UI SYNCHRONIZATION & RESET
     ========================================================= */
  function updateMusicUI() {
    els.musicOnIcon.classList.toggle('hidden', !state.musicEnabled);
    els.musicOffIcon.classList.toggle('hidden', state.musicEnabled);
  }

  function updateSackUI() {
    const slot0 = els.ticketsTray.querySelector('[data-slot="0"]');
    const slot1 = els.ticketsTray.querySelector('[data-slot="1"]');

    if (state.stage >= 2) {
      slot0.disabled = false;
      slot0.className = 'ticket-slot filled';
      slot0.innerHTML = `
        <img class="slot-thumb" src="assets/ticket_piknik.jpg" alt="" />
        <div class="slot-info">
          <span class="slot-title">Билет №1 • Пикник</span>
          <span class="slot-seat">Ряд 10 • Место 32</span>
        </div>
      `;
      slot0.onclick = () => { sfx.playTap(); showReveal('inspect1'); };
    } else {
      slot0.disabled = true;
      slot0.className = 'ticket-slot empty';
      slot0.innerHTML = `<span class="slot-num">Билет 1</span><span class="slot-dash">❄ ждёт в мешке</span>`;
      slot0.onclick = null;
    }

    if (state.stage >= 4) {
      slot1.disabled = false;
      slot1.className = 'ticket-slot filled';
      slot1.innerHTML = `
        <img class="slot-thumb" src="assets/ticket_piknik.jpg" alt="" />
        <div class="slot-info">
          <span class="slot-title">Билет №2 • Пикник</span>
          <span class="slot-seat">Ряд 10 • Место 33</span>
        </div>
      `;
      slot1.onclick = () => { sfx.playTap(); showReveal('inspect2'); };
    } else {
      slot1.disabled = true;
      slot1.className = 'ticket-slot empty';
      slot1.innerHTML = state.stage === 3
        ? `<span class="slot-num">Билет 2</span><span class="slot-dash">✨ шуршит на дне!</span>`
        : `<span class="slot-num">Билет 2</span><span class="slot-dash">❄ тайна</span>`;
      slot1.onclick = null;
    }

    els.sackTouchArea.classList.remove('is-teasing');
    els.actionBtn.classList.remove('is-gold', 'is-muted');

    if (state.stage === 0) {
      els.santaSpeech.textContent =
        `Вот ты где в моём списке, внученька! Залезай-ка со мной в мешок — я тут кое-что особенное для тебя припас!`;
      els.sackHint.textContent = 'Нажми на мешок или кнопку ниже, чтобы Дед Мороз достал подарок';
      els.actionBtn.disabled = false;
      els.actionBtnLabel.textContent = 'Засунуть руку в мешок';
      els.actionBtnSub.textContent = 'Посмотрим, что там внутри 🎄';
    } else if (state.stage === 1) {
      els.santaSpeech.textContent =
        'Ха-ха, ну и насмешила меня эта заправка для борща! Давай-ка, внученька, теперь поглубже поищу настоящий подарок!';
      els.sackHint.textContent = 'Нажми ещё раз — главный подарок точно в мешке!';
      els.actionBtn.disabled = false;
      els.actionBtnLabel.textContent = 'Поискать поглубже в мешке';
      els.actionBtnSub.textContent = 'Теперь точно найдём нужное! ✨';
    } else if (state.stage === 2) {
      els.santaSpeech.textContent =
        'Вот и всё, внученька — подарок вручён, мешок вроде бы пустой… С Новым годом тебя!';
      els.sackHint.textContent = 'Подожди секундочку…';
      els.actionBtn.disabled = true;
      els.actionBtn.classList.add('is-muted');
      els.actionBtnLabel.textContent = 'Мешок вроде бы пуст…';
      els.actionBtnSub.textContent = 'Билет №1 уже твой 🎄';
    } else if (state.stage === 3) {
      els.santaSpeech.textContent =
        'Погоди-ка, внученька! На самом донышке мешка ещё кое-что шуршит! Не идти же на такой концерт одной!';
      els.sackHint.textContent = 'Мешок подпрыгивает — загляни на самое донышко!';
      els.sackTouchArea.classList.add('is-teasing');
      els.actionBtn.disabled = false;
      els.actionBtn.classList.add('is-gold');
      els.actionBtnLabel.textContent = 'Заглянуть на дно мешка!';
      els.actionBtnSub.textContent = 'Там спрятан ещё один сюрприз ✨';
    } else if (state.stage === 4) {
      els.santaSpeech.textContent =
        'Вот теперь оба билета у тебя, внученька! Сектор 2, ряд 10, места 32 и 33 — отличного концерта группы «Пикник» и счастливого Нового года!';
      els.sackHint.textContent = 'Нажми кнопку ниже, чтобы скачать оба билета в одном PDF-файле';
      els.actionBtn.disabled = false;
      els.actionBtn.classList.add('is-gold');
      els.actionBtnLabel.textContent = '🎁 Получить подарок (PDF-билеты)';
      els.actionBtnSub.textContent = 'Оба билета Яндекс Афиши (30 апреля 2027)';
    }
  }

  function showSackScreen() {
    els.gateScreen.classList.add('hidden');
    els.sackScreen.classList.remove('hidden');
    updateSackUI();
    if (state.stage === 2) {
      scheduleSecondTicketTease();
    }
  }

  function handleSecretReset() {
    if (isRummaging) return;
    if (bonusTimerId) { clearTimeout(bonusTimerId); bonusTimerId = null; }

    els.secretResetBtn.classList.remove('reset-pulse');
    void els.secretResetBtn.offsetWidth;
    els.secretResetBtn.classList.add('reset-pulse');
    setTimeout(() => els.secretResetBtn.classList.remove('reset-pulse'), 650);

    state.verified = false;
    state.displayName = 'внученька';
    state.stage = 0;
    decryptedPdfBlob = null;
    try { sessionStorage.removeItem('piknik_k'); } catch (_) {}
    saveState();

    gateStep = 1;
    els.gateInput.value = '';
    els.gateInput.placeholder = 'Напиши своё имя...';
    els.gateStepLabel.textContent = 'Знакомство • Шаг 1 из 2';
    els.gateQuestion.textContent = 'Здравствуй, внученька! С Новым годом!';
    els.gateSubtext.textContent = 'Напомни-ка мне, старому, как тебя зовут?';
    els.gateSubmitText.textContent = 'Ответить Деду Морозу';
    els.gateFeedback.textContent = '';

    els.revealModal.classList.add('hidden');
    els.unlockPdfModal.classList.add('hidden');
    els.sackScreen.classList.add('hidden');
    els.gateScreen.classList.remove('hidden');
    sfx.playSleighBells();
  }

  /* =========================================================
     8. EVENT LISTENERS & BOOTSTRAP
     ========================================================= */
  els.gateForm.addEventListener('submit', handleGateSubmit);
  els.voiceBtn.addEventListener('click', startVoiceRecognition);
  els.sackTouchArea.addEventListener('click', startRummage);
  els.actionBtn.addEventListener('click', startRummage);
  els.revealCloseBtn.addEventListener('click', closeReveal);
  els.secretResetBtn.addEventListener('click', handleSecretReset);

  els.musicBtn.addEventListener('click', () => {
    state.musicEnabled = !state.musicEnabled;
    saveState();
    updateMusicUI();
    sfx.setEnabled(state.musicEnabled);
    sfx.vibrate(14);
  });

  els.unlockPdfForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    sfx.playTap();
    const val = els.unlockPdfInput.value.trim();
    if (!val) {
      els.unlockPdfFeedback.textContent = 'Введи фамилию, внученька!';
      return;
    }
    els.unlockPdfFeedback.textContent = 'Расшифровываю билеты…';
    const ok = await tryDecryptTicketsWithText(val);
    if (!ok) {
      els.unlockPdfFeedback.textContent = 'Фамилия не подошла — попробуй ещё разок!';
      return;
    }
    els.unlockPdfModal.classList.add('hidden');
    triggerPdfDownload();
  });

  els.cancelUnlockBtn.addEventListener('click', () => {
    sfx.playTap();
    els.unlockPdfModal.classList.add('hidden');
  });

  // Auto-start cozy music-box "В лесу родилась ёлочка" on first interaction with 3s fade-in
  const unlockFirst = () => {
    sfx.startIfEnabled();
    document.removeEventListener('pointerdown', unlockFirst);
    document.removeEventListener('touchstart', unlockFirst);
  };
  document.addEventListener('pointerdown', unlockFirst, { passive: true });
  document.addEventListener('touchstart', unlockFirst, { passive: true });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) sfx.setEnabled(false);
    else if (state.musicEnabled) sfx.setEnabled(true);
  });

  // Preload artwork
  ['assets/santa_classic.jpg', 'assets/santa_sack.jpg', 'assets/decoy_borscht.jpg', 'assets/ticket_piknik.jpg']
    .forEach((src) => { const i = new Image(); i.src = src; });

  updateMusicUI();
  initSnowCanvas();
  restorePdfFromSessionIfPossible();

  if (state.verified) {
    showSackScreen();
  }
})();
