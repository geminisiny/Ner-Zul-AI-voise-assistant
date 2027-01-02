(() => {
  'use strict';

  /* =========================================================
     1. STATE & INSTANT SURNAME CHECK (NO PLAINTEXT IN CODE)
     ========================================================= */
  const STORAGE_KEY = 'ded_moroz_skazka_v5';
  const SURNAME_HASH = '5b746212'; // FNV-1a hash of normalized surname

  const VALID_NAME_TOKENS = [
    'лена', 'елена', 'леночка', 'ленуся', 'ленуля', 'ленок',
    'ленчик', 'ленуська', 'еленка', 'ленулька', 'алёна', 'алена', 'алёнка', 'аленка'
  ];

  function fnv1aHex(str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h.toString(16).padStart(8, '0');
  }

  function matchSurname(rawText) {
    const clean = rawText
      .toLowerCase()
      .replace(/ё/g, 'е')
      .replace(/[^а-яa-z\s-]/g, ' ')
      .trim();
    if (!clean) return false;
    const words = clean.split(/\s+/).filter(Boolean);
    const candidates = new Set([clean, ...words]);
    for (const c of candidates) {
      if (fnv1aHex(c) === SURNAME_HASH) return true;
    }
    return false;
  }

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
  let isTransitioning = false;
  let rummageTimers = [];
  let farewellTimerId = null;
  let farewellSurpriseReady = false;

  // Slides where voice input can be used — keep AudioContext completely OFF here so iOS microphone works 100%!
  const VOICE_SLIDES = new Set(['welcome', 'askName', 'askSurname']);

  /* =========================================================
     2. COZY CLASSIC MUSIC-BOX "В ЛЕСУ РОДИЛАСЬ ЁЛОЧКА" + SFX
     (Starts ONLY after greeting slides so iOS Safari mic is never blocked!)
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
        if (VOICE_SLIDES.has(currentSlide)) return; // keep mic session clean during greeting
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

    stopForReset() {
      if (this.fadeRaf) { cancelAnimationFrame(this.fadeRaf); this.fadeRaf = null; }
      if (this.timerId) { clearInterval(this.timerId); this.timerId = null; }
      this.isPlaying = false;
      this.currentVol = 0;
      if (this.ctx) {
        try { this.ctx.close(); } catch (_) {}
        this.ctx = null;
        this.master = null;
        this.reverbIn = null;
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
      if (!state.musicEnabled || VOICE_SLIDES.has(currentSlide)) return;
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
      this.vibrate(14);
      if (VOICE_SLIDES.has(currentSlide)) return;
      this.startIfEnabled();
      if (!state.musicEnabled || !this.ctx) return;
      const now = this.ctx.currentTime;
      this.sfxTone(740, now, 0.07, 'triangle', 0.06, 1020);
    }

    playPageTurn() {
      this.vibrate(16);
      if (VOICE_SLIDES.has(currentSlide)) return;
      this.startIfEnabled();
      if (!state.musicEnabled || !this.ctx) return;
      const now = this.ctx.currentTime;
      this.sfxTone(587.33, now, 0.14, 'sine', 0.055, 880);
      this.sfxTone(1174.66, now + 0.04, 0.18, 'sine', 0.035);
    }

    playSleighBells() {
      if (!state.musicEnabled || VOICE_SLIDES.has(currentSlide)) return;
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
     3. PARTICLE ENGINE: SNOWFALL + TAP SPARKLES + SACK MAGIC + FIREWORKS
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
    directPdfLink: document.getElementById('directPdfLink')
  };

  const fx = new FairytaleFX();

  // Configure native PDF download behavior cleanly per device:
  // - On iOS (iPhone/iPad): main button opens the real HTTPS PDF natively in iOS PDF viewer (with Save to Files / Share)!
  // - On Android & Desktop: main button triggers immediate native download!
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
  if (!isIOS) {
    els.downloadPdfBtn.setAttribute('download', 'Bilety_Piknik.pdf');
    els.directPdfLink.classList.add('hidden');
  }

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
      els.surnameGreeting.textContent = `Ах, ${state.displayName}! Имя знакомое!`;
    } else if (slideName === 'sackIntro') {
      // Greeting & voice input are done -> start the cozy music-box with smooth 3s fade-in!
      sfx.startIfEnabled();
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
    sfx.startIfEnabled();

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

    els.rummageStage.classList.remove('active-dig', 'intense-gold');
    void els.rummageStage.offsetWidth;
    els.rummageStage.classList.add('active-dig');
    if (isGold) els.rummageStage.classList.add('intense-gold');

    sfx.playSackRustle(3.2);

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

    rummageTimers.push(setTimeout(() => {
      fx.triggerFlash();
      if (attempt === 1) sfx.playDecoyPop();
      else sfx.playGrandFanfare();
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
     6. VOICE INPUT (Zero AudioContext conflict on iOS Safari!)
     ========================================================= */
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let activeRecognizer = null;
  let voiceSilenceTimer = null;
  let voiceHandled = false;

  // If browser lacks Web Speech API (e.g. Telegram/Chrome on iOS), turn voice button into helpful keyboard-dictation trigger!
  if (!SpeechRecognition) {
    els.nameVoiceText.textContent = 'Диктовать с клавиатуры 🎙';
    els.surnameVoiceText.textContent = 'Диктовать с клавиатуры 🎙';
  }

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

    if (activeRecognizer) {
      stopVoiceIfActive();
      return;
    }

    if (!SpeechRecognition) {
      fb.classList.remove('is-success');
      fb.textContent = 'Нажми значок микрофона 🎙 справа внизу на клавиатуре!';
      input.focus();
      return;
    }

    voiceHandled = false;
    const rec = new SpeechRecognition();
    rec.lang = 'ru-RU';
    rec.continuous = false;
    rec.interimResults = true;
    rec.maxAlternatives = 3;
    activeRecognizer = rec;

    let latestTranscript = '';

    btn.classList.add('listening');
    label.textContent = 'Слушаю… говори!';
    fb.classList.remove('is-success');
    fb.textContent = isName ? 'Скажи своё имя вслух…' : 'Скажи свою фамилию вслух…';

    const finishWithTranscript = (text) => {
      if (voiceHandled) return;
      const cleanTxt = (text || '').trim();
      if (!cleanTxt) return;
      voiceHandled = true;
      if (voiceSilenceTimer) { clearTimeout(voiceSilenceTimer); voiceSilenceTimer = null; }
      setTimeout(() => { try { rec.stop(); } catch (_) {} }, 60);
      input.value = cleanTxt;
      fb.classList.add('is-success');
      fb.textContent = `Услышал: «${cleanTxt}»`;
      setTimeout(() => {
        if (isName) handleNameSubmit();
        else handleSurnameSubmit();
      }, 320);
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

      if (isName && matchNameVariant(latestTranscript)) {
        finishWithTranscript(latestTranscript);
        return;
      }
      if (!isName && matchSurname(latestTranscript)) {
        finishWithTranscript(latestTranscript);
        return;
      }
      if (hasFinal) {
        finishWithTranscript(latestTranscript);
        return;
      }

      if (voiceSilenceTimer) clearTimeout(voiceSilenceTimer);
      voiceSilenceTimer = setTimeout(() => finishWithTranscript(latestTranscript), 1100);
    };

    rec.onerror = (err) => {
      const code = err && err.error ? err.error : 'error';
      fb.classList.remove('is-success');
      if (code === 'no-speech') {
        fb.textContent = 'Не услышал голоса — нажми ещё раз и скажи погромче!';
      } else if (code === 'not-allowed' || code === 'service-not-allowed') {
        fb.textContent = 'Разреши микрофон или нажми 🎙 внизу на клавиатуре!';
        input.focus();
      } else {
        fb.textContent = `Нажми 🎙 внизу на клавиатуре или напиши! (${code})`;
        input.focus();
      }
    };

    rec.onend = () => {
      if (voiceSilenceTimer) { clearTimeout(voiceSilenceTimer); voiceSilenceTimer = null; }
      activeRecognizer = null;
      btn.classList.remove('listening');
      label.textContent = SpeechRecognition ? 'Сказать голосом' : 'Диктовать с клавиатуры 🎙';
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
      fb.classList.remove('is-success');
      fb.textContent = 'Нажми 🎙 внизу на клавиатуре или напиши буквами!';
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
    stopVoiceIfActive();
    sfx.vibrate(14);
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
    els.nameFeedback.classList.add('is-success');
    els.nameFeedback.textContent = `Здравствуй, ${matched}!`;
    fx.burstTap(fx.w / 2, fx.h * 0.45);
    setTimeout(() => goToSlide('askSurname', true), 400);
  }

  function handleSurnameSubmit(e) {
    if (e) e.preventDefault();
    stopVoiceIfActive();
    sfx.vibrate(14);
    const val = els.surnameInput.value.trim();
    if (!val) {
      els.surnameFeedback.classList.remove('is-success');
      els.surnameFeedback.textContent = 'Напиши или скажи свою фамилию, внученька!';
      return;
    }

    if (!matchSurname(val)) {
      els.surnameFeedback.classList.remove('is-success');
      els.surnameFeedback.textContent = 'Ой, с такой фамилией в списке нет… Проверь ещё разок, внученька!';
      return;
    }

    els.surnameFeedback.classList.add('is-success');
    els.surnameFeedback.textContent = 'Вот ты где в моём списке, внученька!';
    fx.burstTap(fx.w / 2, fx.h * 0.45);
    // Start cozy music & celebration right as we transition into the Magic Sack!
    goToSlide('sackIntro', true);
    sfx.playGrandFanfare();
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
      sfx.vibrate(16);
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

  // Tap sparkles everywhere (AudioContext only initializes after greeting slides!)
  document.addEventListener('pointerdown', (e) => {
    if (!VOICE_SLIDES.has(currentSlide)) {
      sfx.startIfEnabled();
    }
    fx.burstTap(e.clientX, e.clientY);
  }, { passive: true });

  // Tap anywhere on story slides (or press the big button) to advance
  els.storyDeck.addEventListener('click', (e) => {
    if (isTransitioning) return;

    const btn = e.target.closest('[data-action]');
    if (btn) {
      e.stopPropagation();
      executeAction(btn.dataset.action);
      return;
    }

    if (e.target.closest('input, form, button, a')) return;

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

  // Celebratory sound + fireworks when tapping the native PDF link (NEVER preventDefault!)
  els.downloadPdfBtn.addEventListener('click', () => {
    sfx.playGrandFanfare();
    fx.launchFireworksShow(4);
  });

  els.musicBtn.addEventListener('click', () => {
    state.musicEnabled = !state.musicEnabled;
    saveState();
    updateMusicUI();
    sfx.setEnabled(state.musicEnabled);
    sfx.vibrate(14);
  });

  els.secretResetBtn.addEventListener('click', () => {
    clearActiveTimers();
    stopVoiceIfActive();
    sfx.stopForReset();
    isTransitioning = false;

    els.secretResetBtn.classList.remove('reset-pulse');
    void els.secretResetBtn.offsetWidth;
    els.secretResetBtn.classList.add('reset-pulse');
    setTimeout(() => els.secretResetBtn.classList.remove('reset-pulse'), 650);

    state.slide = 'welcome';
    state.displayName = 'Лена';
    saveState();

    els.nameInput.value = '';
    els.nameFeedback.textContent = '';
    els.surnameInput.value = '';
    els.surnameFeedback.textContent = '';
    sfx.vibrate(18);

    goToSlide('welcome', true);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) sfx.setEnabled(false);
    else if (state.musicEnabled && !VOICE_SLIDES.has(currentSlide)) sfx.setEnabled(true);
  });

  ['assets/santa_classic.jpg', 'assets/santa_sack.jpg', 'assets/decoy_borscht.jpg', 'assets/ticket_piknik.jpg']
    .forEach((src) => { const i = new Image(); i.src = src; });

  updateMusicUI();

  const validSlides = new Set(['welcome', 'askName', 'askSurname', 'sackIntro', 'decoy', 'ticket1', 'farewell', 'finale']);
  const startSlide = validSlides.has(state.slide) ? state.slide : 'welcome';
  goToSlide(startSlide, false);
})();
