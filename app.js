(() => {
  'use strict';

  /* =========================================================
     1. PRIZE POOL CONFIGURATION
     ========================================================= */
  const PRIZES = {
    blanket: {
      id: 'blanket',
      name: 'Тёплый плед, светящийся в темноте',
      shortName: 'Светящийся плед',
      rarity: 4,
      image: 'assets/prize_blanket.jpg',
      emoji: '🌌',
      quote: '«Пусть зимними вечерами тебя согревает мягкий серый плед, а волшебные олени тихо светятся в темноте!» — Дед Мороз'
    },
    sweets: {
      id: 'sweets',
      name: 'Кулёк сладостей',
      shortName: 'Кулёк сладостей',
      rarity: 4,
      image: 'assets/prize_sweets.jpg',
      emoji: '🍬',
      quote: '«Настоящая новогодняя классика! Целый мешочек самых разных вкусностей — чтобы год был сладким до самого декабря!» — Дед Мороз'
    },
    headphones: {
      id: 'headphones',
      name: 'Беспроводные наушники Anker Soundcore Liberty 5',
      shortName: 'Anker Liberty 5',
      rarity: 5,
      image: 'assets/prize_headphones.jpg',
      emoji: '🎧',
      quote: '«ЛЕГЕНДАРНЫЙ 5★ ДРОП! Кристальный звук, тишина шумоподавления и любимая музыка всегда с тобой. С Новым Годом!» — Дед Мороз'
    }
  };

  const DECOY_ITEMS = [
    // 5★ Legendary temptations
    { id: 'iphone18', name: 'iPhone 18 512 GB', rarity: 5, emoji: '📱' },
    { id: 'bitcoin', name: '1 Bitcoin', rarity: 5, emoji: '₿' },
    { id: 'cash200k', name: '200 000 рублей', rarity: 5, emoji: '💵' },
    { id: 'japan', name: 'Путешествие в Японию', rarity: 5, emoji: '🗾' },
    { id: 'porsche', name: 'Porsche 911', rarity: 5, emoji: '🏎️' },
    { id: 'macbook', name: 'MacBook Pro M6', rarity: 5, emoji: '💻' },
    { id: 'flat', name: 'Квартира в центре', rarity: 5, emoji: '🏙️' },

    // 4★ Epic & fun medium prizes
    { id: 'ny_mood', name: 'Новогоднее настроение', rarity: 4, emoji: '🎄' },
    { id: 'primogems', name: '100 000 Примогемов', rarity: 4, emoji: '✨' },
    { id: 'ps6', name: 'PlayStation 6', rarity: 4, emoji: '🎮' },
    { id: 'coffee', name: 'Кофемашина', rarity: 4, emoji: '☕' },
    { id: 'spa', name: 'Сертификат в SPA', rarity: 4, emoji: '🧖‍♀️' },
    { id: 'sushi', name: 'Годовой запас суши', rarity: 4, emoji: '🍣' },
    { id: 'robot', name: 'Робот-пылесос', rarity: 4, emoji: '🤖' },

    // 3★ Funny & dirt-cheap options
    { id: 'watermelon', name: 'Арбуз', rarity: 3, emoji: '🍉' },
    { id: 'grandpa_kiss', name: 'Поцелуй с дедом', rarity: 3, emoji: '💋' },
    { id: 'liver_pancake', name: 'Печёночный оладушек', rarity: 3, emoji: '🥞' },
    { id: 'shawarma', name: 'Огромная шаурма', rarity: 3, emoji: '🌯' },
    { id: 'tangerines', name: 'Килограмм мандаринов', rarity: 3, emoji: '🍊' },
    { id: 'socks', name: 'Носки с оленями', rarity: 3, emoji: '🧦' },
    { id: 'buckwheat', name: 'Пачка гречки', rarity: 3, emoji: '🌾' },
    { id: 'zucchini', name: 'Кабачок от бабушки', rarity: 3, emoji: '🥒' },
    { id: 'slipper', name: 'Один левый тапок', rarity: 3, emoji: '🩴' },
    { id: 'bagofbags', name: 'Пакет с пакетами', rarity: 3, emoji: '🛍️' },
    { id: 'emptybox', name: 'Пустая коробка от iPhone', rarity: 3, emoji: '📦' },
    { id: 'tram', name: 'Билет на трамвай', rarity: 3, emoji: '🚋' },
    { id: 'bubblegum', name: 'Жвачка по рублю', rarity: 3, emoji: '🫧' },
    { id: 'bubblewrap', name: 'Рулон пупырки', rarity: 3, emoji: '⚪' },
    { id: 'magnet', name: 'Магнитик на холодильник', rarity: 3, emoji: '🧲' }
  ];

  const ALL_ITEMS = [
    PRIZES.headphones,
    PRIZES.blanket,
    PRIZES.sweets,
    ...DECOY_ITEMS
  ];

  const DECOY_MAP = Object.fromEntries(DECOY_ITEMS.map((item) => [item.id, item]));

  // Two guaranteed orders; Anker Soundcore Liberty 5 headphones are ALWAYS 3rd (last)
  const PRIZE_ORDERS = [
    ['blanket', 'sweets', 'headphones'],
    ['sweets', 'blanket', 'headphones']
  ];

  const SANTA_SPEECHES = {
    3: '«Крути звёздную рулетку! У тебя есть 3 волшебные попытки — пусть Новый год исполнит желание!»',
    2: '«Отличное начало! Впереди ещё 2 крутки — звёзды уже разгораются ярче!»',
    1: '«Последняя крутка! Чувствую, небеса готовят что-то по-настоящему легендарное…»',
    0: '«Все 3 подарка открыты! С Новым Годом! Нажми на любой подарок ниже, чтобы рассмотреть его снова.»'
  };

  /* =========================================================
     2. PERSISTENT STATE
     ========================================================= */
  const STORAGE_KEY = 'santa_genshin_roulette_v1';
  const TOTAL_SPINS = 3;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const orderVariant = parsed.orderVariant === 1 ? 1 : 0;
        const usedSpins = Number.isInteger(parsed.usedSpins)
          ? Math.max(0, Math.min(TOTAL_SPINS, parsed.usedSpins))
          : 0;
        const wonIds = Array.isArray(parsed.wonIds)
          ? parsed.wonIds.filter((id) => Boolean(PRIZES[id])).slice(0, TOTAL_SPINS)
          : [];
        const soundEnabled = parsed.soundEnabled !== false;
        return { orderVariant, usedSpins, wonIds, soundEnabled };
      }
    } catch (_) {
      // Ignore storage errors (private browsing)
    }
    return {
      orderVariant: 0,
      usedSpins: 0,
      wonIds: [],
      soundEnabled: true
    };
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Ignore storage errors
    }
  }

  const state = loadState();
  let isSpinning = false;
  let activeIdleAnim = null;

  /* =========================================================
     3. WEB AUDIO SYNTHESIZER (iOS Safari Safe)
     ========================================================= */
  class SoundEngine {
    constructor() {
      this.ctx = null;
    }

    unlock() {
      if (!state.soundEnabled) return;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    tone(freq, startTime, duration, type = 'sine', peakGain = 0.12, endFreq = null) {
      if (!this.ctx || !state.soundEnabled) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);
      if (endFreq) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, startTime + duration);
      }
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.02);
    }

    playClick() {
      this.unlock();
      if (!this.ctx || !state.soundEnabled) return;
      const now = this.ctx.currentTime;
      this.tone(720, now, 0.07, 'triangle', 0.08, 980);
      this.tone(1440, now + 0.015, 0.06, 'sine', 0.04);
    }

    playTick(rarity = 3) {
      if (!this.ctx || !state.soundEnabled) return;
      const now = this.ctx.currentTime;
      const base = rarity === 5 ? 1180 : rarity === 4 ? 920 : 690;
      this.tone(base, now, 0.038, 'triangle', rarity === 5 ? 0.095 : 0.065, base * 0.65);
    }

    playLock(isFiveStar) {
      if (!this.ctx || !state.soundEnabled) return;
      const now = this.ctx.currentTime;
      const notes = isFiveStar ? [523.25, 659.25, 783.99, 1046.5] : [440, 554.37, 659.25];
      notes.forEach((f, idx) => {
        this.tone(f, now + idx * 0.055, 0.45, 'triangle', 0.09);
      });
    }

    playWishMeteor(isFiveStar) {
      if (!this.ctx || !state.soundEnabled) return;
      const now = this.ctx.currentTime;

      // 1. Filtered cosmic wind whoosh (white noise through sweeping bandpass filter)
      try {
        const dur = 2.75;
        const sampleRate = this.ctx.sampleRate;
        const buf = this.ctx.createBuffer(1, Math.floor(sampleRate * dur), sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < data.length; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        const noise = this.ctx.createBufferSource();
        noise.buffer = buf;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.Q.setValueAtTime(2.6, now);
        filter.frequency.setValueAtTime(260, now);
        filter.frequency.exponentialRampToValueAtTime(1650, now + 1.15);
        filter.frequency.exponentialRampToValueAtTime(3200, now + 2.15);
        filter.frequency.exponentialRampToValueAtTime(420, now + dur);

        const nGain = this.ctx.createGain();
        nGain.gain.setValueAtTime(0.0001, now);
        nGain.gain.exponentialRampToValueAtTime(0.06, now + 0.5);
        nGain.gain.exponentialRampToValueAtTime(isFiveStar ? 0.12 : 0.085, now + 1.2);
        nGain.gain.exponentialRampToValueAtTime(0.14, now + 2.25);
        nGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

        noise.connect(filter);
        filter.connect(nGain);
        nGain.connect(this.ctx.destination);
        noise.start(now);
        noise.stop(now + dur + 0.05);
      } catch (_) {
        // Fallback silently if noise buffer unsupported
      }

      // 2. Blue fakeout starry glide (0.0s -> 1.0s)
      const blueGlide = [523.25, 659.25, 783.99, 987.77];
      blueGlide.forEach((f, i) => {
        this.tone(f, now + i * 0.18, 0.7, 'sine', 0.045);
      });

      // 3. Color-Turn Ignition (~1.12s): Violet shimmer (4★) or Golden Fanfare (5★)
      const ign = now + 1.12;
      const ignitionArp = isFiveStar
        ? [523.25, 659.25, 783.99, 987.77, 1174.66, 1318.51, 1567.98, 2093.0]
        : [440.0, 554.37, 659.25, 880.0, 1108.73, 1318.51];
      ignitionArp.forEach((f, i) => {
        this.tone(f, ign + i * 0.095, 0.9, 'sine', isFiveStar ? 0.07 : 0.058);
        this.tone(f * 2, ign + i * 0.095 + 0.02, 0.45, 'triangle', 0.022);
      });

      // Warm orchestral pad swell on ignition
      const pad = isFiveStar ? [261.63, 392.0, 493.88, 587.33] : [220.0, 329.63, 440.0];
      pad.forEach((f) => this.tone(f, ign + 0.05, 1.35, 'triangle', 0.055));

      // 4. Camera Dive & Supernova Impact (~2.22s)
      const impact = now + 2.22;
      this.tone(125, impact, 0.72, 'sine', 0.18, 36); // Sub-bass boom
      const burstChord = isFiveStar
        ? [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5, 1318.51]
        : [293.66, 369.99, 440.0, 587.33, 880.0, 1174.66];
      burstChord.forEach((f) => {
        this.tone(f, impact, 1.45, 'triangle', 0.068);
      });
    }

    playReveal(isFiveStar) {
      if (!this.ctx || !state.soundEnabled) return;
      const now = this.ctx.currentTime;

      // Silhouette flash resonance (0.0s)
      this.tone(isFiveStar ? 783.99 : 659.25, now, 0.45, 'sine', 0.065);

      // Color-snap impact chord (0.35s)
      const snap = now + 0.35;
      const snapChord = isFiveStar
        ? [261.63, 392.0, 523.25, 659.25, 987.77, 1567.98]
        : [220.0, 329.63, 440.0, 554.37, 880.0];
      snapChord.forEach((f) => this.tone(f, snap, 1.15, 'triangle', 0.065));

      // Per-star ascending harp pings synced with CSS star slams (0.48s+)
      const starCount = isFiveStar ? 5 : 4;
      const scale = isFiveStar
        ? [523.25, 659.25, 783.99, 987.77, 1318.51]
        : [440.0, 554.37, 659.25, 880.0];
      for (let i = 0; i < starCount; i++) {
        const st = now + 0.48 + i * 0.115;
        this.tone(scale[i], st, 0.72, 'sine', 0.092);
        this.tone(scale[i] * 2, st + 0.015, 0.38, 'triangle', 0.032);
      }

      // Lush final shimmer bell chord
      const finale = now + 0.54 + starCount * 0.115;
      const chord = isFiveStar
        ? [261.63, 392.0, 523.25, 659.25, 783.99, 1046.5, 1567.98]
        : [220.0, 329.63, 440.0, 554.37, 659.25, 1108.73];
      chord.forEach((f) => this.tone(f, finale, 1.55, 'sine', 0.058));
    }

    playResetChime() {
      this.unlock();
      if (!this.ctx || !state.soundEnabled) return;
      const now = this.ctx.currentTime;
      this.tone(1174.66, now, 0.22, 'sine', 0.045);
      this.tone(1567.98, now + 0.08, 0.28, 'sine', 0.045);
    }
  }

  const sfx = new SoundEngine();

  /* =========================================================
     4. DOM REFERENCES
     ========================================================= */
  const els = {
    bgCanvas: document.getElementById('bgCanvas'),
    secretResetBtn: document.getElementById('secretResetBtn'),
    spinsCountText: document.getElementById('spinsCountText'),
    detailsBtn: document.getElementById('detailsBtn'),
    soundBtn: document.getElementById('soundBtn'),
    soundOnIcon: document.getElementById('soundOnIcon'),
    soundOffIcon: document.getElementById('soundOffIcon'),
    bannerCard: document.querySelector('.banner-card'),
    santaSpeech: document.getElementById('santaSpeech'),
    rouletteStatus: document.getElementById('rouletteStatus'),
    rouletteFrame: document.getElementById('rouletteFrame'),
    rouletteViewport: document.getElementById('rouletteViewport'),
    rouletteTrack: document.getElementById('rouletteTrack'),
    pointerTop: document.getElementById('pointerTop'),
    pointerBottom: document.getElementById('pointerBottom'),
    giftsTray: document.getElementById('giftsTray'),
    spinBtn: document.getElementById('spinBtn'),
    spinBtnLabel: document.getElementById('spinBtnLabel'),
    spinBtnSubText: document.getElementById('spinBtnSubText'),
    wishCutscene: document.getElementById('wishCutscene'),
    wishCanvas: document.getElementById('wishCanvas'),
    wishFlash: document.getElementById('wishFlash'),
    skipCutsceneBtn: document.getElementById('skipCutsceneBtn'),
    revealModal: document.getElementById('revealModal'),
    revealParticles: document.getElementById('revealParticles'),
    revealNewBadge: document.getElementById('revealNewBadge'),
    revealRarityPill: document.getElementById('revealRarityPill'),
    revealImg: document.getElementById('revealImg'),
    revealStars: document.getElementById('revealStars'),
    revealTitle: document.getElementById('revealTitle'),
    revealQuote: document.getElementById('revealQuote'),
    claimBtn: document.getElementById('claimBtn'),
    detailsModal: document.getElementById('detailsModal'),
    detailsBody: document.getElementById('detailsBody'),
    closeDetailsBtn: document.getElementById('closeDetailsBtn')
  };

  /* =========================================================
     5. AMBIENT STARFIELD & SNOWFALL CANVAS
     ========================================================= */
  function initAmbientCanvas() {
    const canvas = els.bgCanvas;
    const ctx = canvas.getContext('2d');
    let w = 0;
    let h = 0;
    const stars = [];
    const flakes = [];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener('resize', resize);

    for (let i = 0; i < 60; i++) {
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.4 + 0.4,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.02 + 0.008
      });
    }

    for (let i = 0; i < 38; i++) {
      flakes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 2.2 + 0.9,
        vy: Math.random() * 0.55 + 0.25,
        vx: (Math.random() - 0.5) * 0.35,
        drift: Math.random() * Math.PI * 2,
        alpha: Math.random() * 0.45 + 0.2
      });
    }

    function frame() {
      ctx.clearRect(0, 0, w, h);

      // Stars
      for (const s of stars) {
        s.phase += s.speed;
        const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(s.phase));
        ctx.fillStyle = `rgba(255, 244, 214, ${a.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x % w, s.y % h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Snowflakes
      for (const f of flakes) {
        f.drift += 0.014;
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.drift) * 0.28;
        if (f.y > h + 8) {
          f.y = -8;
          f.x = Math.random() * w;
        }
        if (f.x < -8) f.x = w + 8;
        if (f.x > w + 8) f.x = -8;

        ctx.fillStyle = `rgba(218, 240, 255, ${f.alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }

      requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  /* =========================================================
     6. ROULETTE RENDERING & SPIN ENGINE
     ========================================================= */
  const CARD_WIDTH = 116;
  const CARD_GAP = 10;
  const CARD_STEP = CARD_WIDTH + CARD_GAP;

  function createCardElement(item) {
    const card = document.createElement('div');
    card.className = `r-card rarity-${item.rarity}`;

    const stars = '★'.repeat(item.rarity);
    const visualHTML = item.image
      ? `<img class="r-card-thumb" src="${item.image}" alt="" draggable="false" />`
      : `<span class="r-card-emoji" aria-hidden="true">${item.emoji}</span>`;

    card.innerHTML = `
      <div class="r-card-stars">${stars}</div>
      <div class="r-card-visual">${visualHTML}</div>
      <div class="r-card-name">${item.name}</div>
    `;
    return card;
  }

  function shuffleArray(list) {
    const arr = [...list];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function renderIdleReel() {
    if (activeIdleAnim) {
      cancelAnimationFrame(activeIdleAnim);
      activeIdleAnim = null;
    }

    const showcase = shuffleArray([
      DECOY_MAP.iphone18,
      DECOY_MAP.watermelon,
      PRIZES.headphones,
      DECOY_MAP.ny_mood,
      DECOY_MAP.grandpa_kiss,
      DECOY_MAP.bitcoin,
      DECOY_MAP.liver_pancake,
      PRIZES.blanket,
      DECOY_MAP.cash200k,
      DECOY_MAP.socks,
      PRIZES.sweets,
      DECOY_MAP.primogems,
      DECOY_MAP.zucchini,
      DECOY_MAP.porsche,
      DECOY_MAP.tangerines
    ]);

    const doubled = [...showcase, ...showcase];
    els.rouletteTrack.innerHTML = '';
    doubled.forEach((item) => els.rouletteTrack.appendChild(createCardElement(item)));

    const loopWidth = showcase.length * CARD_STEP;
    let offset = 0;

    function tickIdle() {
      if (isSpinning) return;
      offset = (offset + 0.42) % loopWidth;
      els.rouletteTrack.style.transform = `translate3d(${-offset}px, 0, 0)`;
      activeIdleAnim = requestAnimationFrame(tickIdle);
    }

    activeIdleAnim = requestAnimationFrame(tickIdle);
  }

  function buildSpinReel(winnerPrize, spinNumber) {
    const REEL_LENGTH = 62;
    const WIN_INDEX = 48;

    // Dramatic near-miss neighbors so the player genuinely thinks it will stop on Porsche 911, Left Slipper, etc.!
    // [WIN-1 (creeping right over this!), WIN+1 (looming right after!), WIN-2, WIN+2]
    const nearMissSets = [
      [DECOY_MAP.porsche, DECOY_MAP.slipper, DECOY_MAP.ny_mood, DECOY_MAP.iphone18],
      [DECOY_MAP.slipper, DECOY_MAP.iphone18, DECOY_MAP.bitcoin, DECOY_MAP.liver_pancake],
      [DECOY_MAP.grandpa_kiss, DECOY_MAP.liver_pancake, DECOY_MAP.cash200k, DECOY_MAP.porsche]
    ];
    const neighbors = nearMissSets[spinNumber] || nearMissSets[0];

    const reel = [];
    for (let i = 0; i < REEL_LENGTH; i++) {
      if (i === WIN_INDEX) {
        reel.push(winnerPrize);
      } else if (i === WIN_INDEX - 1) {
        reel.push(neighbors[0]);
      } else if (i === WIN_INDEX + 1) {
        reel.push(neighbors[1]);
      } else if (i === WIN_INDEX - 2) {
        reel.push(neighbors[2]);
      } else if (i === WIN_INDEX + 2) {
        reel.push(neighbors[3]);
      } else {
        // Weighted mix of decoys + occasional glimpses of the other real gifts early on
        let pick;
        if (i === 12) {
          pick = PRIZES.blanket;
        } else if (i === 23) {
          pick = PRIZES.sweets;
        } else if (i === 34) {
          pick = PRIZES.headphones;
        } else {
          pick = DECOY_ITEMS[Math.floor(Math.random() * DECOY_ITEMS.length)];
        }
        // Avoid identical consecutive cards
        if (reel.length > 0 && reel[reel.length - 1].id === pick.id) {
          pick = DECOY_ITEMS[(DECOY_ITEMS.indexOf(pick) + 3) % DECOY_ITEMS.length];
        }
        reel.push(pick);
      }
    }

    return { reel, winIndex: WIN_INDEX };
  }

  function kickPointers() {
    els.pointerTop.classList.add('tick-kick');
    els.pointerBottom.classList.add('tick-kick');
    clearTimeout(kickPointers._t);
    kickPointers._t = setTimeout(() => {
      els.pointerTop.classList.remove('tick-kick');
      els.pointerBottom.classList.remove('tick-kick');
    }, 65);
  }

  function startSpin() {
    const spinsLeft = TOTAL_SPINS - state.usedSpins;
    if (isSpinning || spinsLeft <= 0) return;

    sfx.unlock();
    sfx.playClick();

    isSpinning = true;
    if (activeIdleAnim) {
      cancelAnimationFrame(activeIdleAnim);
      activeIdleAnim = null;
    }

    const currentSpinIndex = state.usedSpins; // 0, 1, or 2
    const order = PRIZE_ORDERS[state.orderVariant];
    const winnerId = order[currentSpinIndex];
    const winnerPrize = PRIZES[winnerId];

    // Update UI to spinning state
    els.bannerCard.classList.add('spinning');
    els.rouletteFrame.classList.remove('lock-4', 'lock-5');
    els.rouletteStatus.textContent = 'ЗВЁЗДЫ РЕШАЮТ СУДЬБУ…';
    els.spinBtn.disabled = true;
    els.spinBtn.classList.add('is-spinning');
    els.spinBtnLabel.textContent = 'Крутится рулетка…';
    els.spinBtnSubText.textContent = 'Загадывай желание ✦';

    // Build reel
    const { reel, winIndex } = buildSpinReel(winnerPrize, currentSpinIndex);
    els.rouletteTrack.innerHTML = '';
    const cardEls = reel.map((item) => {
      const el = createCardElement(item);
      els.rouletteTrack.appendChild(el);
      return el;
    });

    const viewportCenter = els.rouletteViewport.clientWidth / 2;
    const startOffset = 0;
    // Land near the left inner edge of the winning card (18..32px past the border from WIN-1)
    // so the pointer crawls agonizingly over WIN-1 (e.g. "Porsche 911" / "Один левый тапок")
    // and barely slips across the border at the very last moment!
    const edgeOffset = -(26 + Math.random() * 14);
    const targetOffset = winIndex * CARD_STEP + CARD_WIDTH / 2 - viewportCenter + edgeOffset;

    const DURATION = 5800;
    const startTime = performance.now();
    let lastPassedIndex = -1;

    function easeSuspenseOut(t) {
      // Strong front momentum + agonizing slow crawl across the last 2 cards without ever stalling
      return 0.80 * (1 - Math.pow(1 - t, 4.9)) + 0.20 * (1 - Math.pow(1 - t, 2.25));
    }

    function animateSpin(now) {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / DURATION);
      const eased = easeSuspenseOut(progress);
      const currentX = startOffset + (targetOffset - startOffset) * eased;

      els.rouletteTrack.style.transform = `translate3d(${-currentX}px, 0, 0)`;

      // Determine card currently under center pointer
      const centerPosInTrack = currentX + viewportCenter;
      const currentCardIdx = Math.floor(centerPosInTrack / CARD_STEP);
      if (currentCardIdx !== lastPassedIndex && currentCardIdx >= 0 && currentCardIdx < reel.length) {
        lastPassedIndex = currentCardIdx;
        sfx.playTick(reel[currentCardIdx].rarity);
        kickPointers();
      }

      if (progress < 1) {
        requestAnimationFrame(animateSpin);
      } else {
        // Locked onto the winning prize!
        const winCardEl = cardEls[winIndex];
        if (winCardEl) winCardEl.classList.add('winner-locked');
        els.rouletteFrame.classList.add(winnerPrize.rarity === 5 ? 'lock-5' : 'lock-4');
        els.rouletteStatus.textContent = winnerPrize.rarity === 5
          ? '★★★★★ ЛЕГЕНДАРНЫЙ СИГНАЛ!'
          : '★★★★ ЗВЁЗДНЫЙ ОТКЛИК!';
        sfx.playLock(winnerPrize.rarity === 5);

        // Record spin immediately so refresh mid-cutscene still preserves state
        state.usedSpins += 1;
        state.wonIds.push(winnerPrize.id);
        saveState();
        updateStaticUI();

        setTimeout(() => {
          playWishCutscene(winnerPrize, () => {
            showRevealModal(winnerPrize, true);
          });
        }, 620);
      }
    }

    requestAnimationFrame(animateSpin);
  }

  /* =========================================================
     7. AUTHENTIC GENSHIN IMPACT WISH METEOR CUTSCENE
     ========================================================= */
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function lerpRGB(c1, c2, t) {
    return [
      Math.round(lerp(c1[0], c2[0], t)),
      Math.round(lerp(c1[1], c2[1], t)),
      Math.round(lerp(c1[2], c2[2], t))
    ];
  }

  function playWishCutscene(prize, onComplete) {
    const isFiveStar = prize.rarity === 5;
    const overlay = els.wishCutscene;
    const canvas = els.wishCanvas;
    const ctx = canvas.getContext('2d');

    overlay.classList.remove('hidden');
    els.wishFlash.classList.remove('active');

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    sfx.playWishMeteor(isFiveStar);

    // Rich cosmic starfield with twinkle phases
    const bgStars = Array.from({ length: 135 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h * 0.85,
      r: Math.random() * 1.9 + 0.35,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.08 + 0.03,
      isDiamond: Math.random() < 0.16
    }));

    // Layered Genshin twilight cloudscape along the bottom horizon
    const clouds = Array.from({ length: 18 }, (_, i) => ({
      x: (w / 14) * i - w * 0.12 + (Math.random() - 0.5) * 35,
      y: h * (0.77 + (i % 3) * 0.07) + (Math.random() - 0.5) * 18,
      rx: 72 + Math.random() * 78,
      ry: 32 + Math.random() * 28,
      drift: (Math.random() * 0.25 + 0.1) * (i % 2 === 0 ? 1 : -1)
    }));

    // Speed lines for the final dive
    const speedLines = Array.from({ length: 34 }, (_, i) => ({
      angle: (Math.PI * 2 * i) / 34 + (Math.random() - 0.5) * 0.1,
      inner: 38 + Math.random() * 70,
      len: 120 + Math.random() * 240,
      width: Math.random() * 2.4 + 0.8
    }));

    const trail = [];
    const stardust = [];
    const burstParticles = [];
    let finished = false;
    let rafId = null;

    const TOTAL_MS = 3100;
    const IGNITION_T = 0.36; // Classic blue -> purple/gold reveal turn!
    const DIVE_T = 0.72;     // Camera dive & supernova impact
    const startTime = performance.now();

    const BLUE_RGB = [110, 212, 255];
    const TARGET_RGB = isFiveStar ? [255, 196, 56] : [196, 108, 255];
    const TARGET_CORE_RGB = isFiveStar ? [255, 240, 170] : [238, 196, 255];

    function finish() {
      if (finished) return;
      finished = true;
      if (rafId) cancelAnimationFrame(rafId);
      els.skipCutsceneBtn.onclick = null;
      els.wishFlash.classList.add('active');
      setTimeout(() => {
        overlay.classList.add('hidden');
        els.wishFlash.classList.remove('active');
        onComplete();
      }, 210);
    }

    els.skipCutsceneBtn.onclick = () => {
      finish();
    };

    function drawCelestiaRing(cx, cy, radius, rot, alpha) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.strokeStyle = `rgba(218, 232, 255, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.setLineDash([5, 9]);
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.82, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      for (let i = 0; i < 4; i++) {
        const a = (Math.PI / 2) * i;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * radius * 0.74, Math.sin(a) * radius * 0.74);
        ctx.lineTo(Math.cos(a) * radius * 1.08, Math.sin(a) * radius * 1.08);
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawFrame(now) {
      if (finished) return;
      const t = Math.min(1, (now - startTime) / TOTAL_MS);

      // Smooth rarity color turn starting right at IGNITION_T
      const turnProgress = Math.max(0, Math.min(1, (t - IGNITION_T) / 0.14));
      const rgb = lerpRGB(BLUE_RGB, TARGET_RGB, turnProgress);
      const coreRgb = lerpRGB([215, 245, 255], TARGET_CORE_RGB, turnProgress);
      const glowStr = `${rgb[0]}, ${rgb[1]}, ${rgb[2]}`;
      const coreStr = `${coreRgb[0]}, ${coreRgb[1]}, ${coreRgb[2]}`;

      // 1. Deep Genshin night sky shifting subtly warm/violet as comet ignites
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#030716');
      sky.addColorStop(0.5, turnProgress > 0.1
        ? `rgb(${Math.round(lerp(11, isFiveStar ? 38 : 30, turnProgress))}, ${Math.round(lerp(22, isFiveStar ? 26 : 16, turnProgress))}, ${Math.round(lerp(56, isFiveStar ? 34 : 74, turnProgress))})`
        : '#0b1638');
      sky.addColorStop(1, turnProgress > 0.1
        ? `rgb(${Math.round(lerp(24, isFiveStar ? 78 : 66, turnProgress))}, ${Math.round(lerp(42, isFiveStar ? 48 : 28, turnProgress))}, ${Math.round(lerp(94, isFiveStar ? 32 : 124, turnProgress))})`
        : '#182a5e');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Faint Celestia astrolabe rotating in upper sky
      drawCelestiaRing(w * 0.5, h * 0.34, Math.min(w, h) * 0.34, t * 0.7, 0.11 + turnProgress * 0.08);

      // 2. Twinkling stars
      for (const s of bgStars) {
        s.phase += s.speed;
        const a = 0.28 + 0.65 * (0.5 + 0.5 * Math.sin(s.phase));
        if (s.isDiamond) {
          drawFourPointStar(ctx, s.x, s.y, s.r * 2.8, `rgba(255, 250, 232, ${(a * 0.85).toFixed(2)})`);
        } else {
          ctx.fillStyle = `rgba(255, 250, 236, ${a.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 3. Twilight clouds illuminated dynamically by the comet overhead
      for (const c of clouds) {
        c.x += c.drift;
        const cloudGrad = ctx.createRadialGradient(c.x, c.y - c.ry * 0.35, c.ry * 0.15, c.x, c.y, c.rx);
        cloudGrad.addColorStop(0, `rgba(${glowStr}, ${(0.22 + turnProgress * 0.24).toFixed(2)})`);
        cloudGrad.addColorStop(0.55, `rgba(28, 38, 78, 0.52)`);
        cloudGrad.addColorStop(1, 'rgba(10, 15, 36, 0)');
        ctx.fillStyle = cloudGrad;
        ctx.beginPath();
        ctx.ellipse(c.x, c.y, c.rx, c.ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Meteor cubic Bezier trajectory: classic Genshin sweep from upper-left -> arching high across sky -> diving to center
      const p0 = { x: w * 0.08, y: h * 0.12 };
      const p1 = { x: w * 0.88, y: h * 0.06 };
      const p2 = { x: w * 0.18, y: h * 0.34 };
      const p3 = { x: w * 0.5, y: h * 0.45 };

      if (t <= DIVE_T) {
        const mt = t / DIVE_T;
        const easeM = mt < 0.5
          ? 1.55 * mt * mt + 0.22 * mt
          : 1 - Math.pow(1 - mt, 2.2) * 0.65;
        const u = Math.min(1, easeM);
        const inv = 1 - u;

        const mx = inv * inv * inv * p0.x + 3 * inv * inv * u * p1.x + 3 * inv * u * u * p2.x + u * u * u * p3.x;
        const my = inv * inv * inv * p0.y + 3 * inv * inv * u * p1.y + 3 * inv * u * u * p2.y + u * u * u * p3.y;

        // Tangent direction for perpendicular helix ribbons
        const prev = trail.length > 0 ? trail[trail.length - 1] : { x: mx - 1, y: my };
        const angle = Math.atan2(my - prev.y, mx - prev.x);
        const nx = -Math.sin(angle);
        const ny = Math.cos(angle);

        trail.push({ x: mx, y: my, nx, ny, turn: turnProgress, time: t });
        if (trail.length > 48) trail.shift();

        // Spawn sparkling stardust off the comet
        const spawnCount = turnProgress > 0.2 ? (isFiveStar ? 5 : 3) : 2;
        for (let k = 0; k < spawnCount; k++) {
          stardust.push({
            x: mx + (Math.random() - 0.5) * 18,
            y: my + (Math.random() - 0.5) * 18,
            vx: (Math.random() - 0.5) * 1.8 - Math.cos(angle) * 0.9,
            vy: (Math.random() - 0.5) * 1.8 - Math.sin(angle) * 0.9,
            life: 1,
            size: Math.random() * 4.5 + 1.5,
            isStar: Math.random() < 0.45,
            color: turnProgress > 0.2 ? glowStr : '145, 224, 255'
          });
        }

        // Draw sweeping comet luminous tail
        for (let i = 1; i < trail.length; i++) {
          const pt = trail[i];
          const prevPt = trail[i - 1];
          const ratio = i / trail.length;
          const segRgb = lerpRGB(BLUE_RGB, TARGET_RGB, pt.turn);
          const segStr = `${segRgb[0]}, ${segRgb[1]}, ${segRgb[2]}`;

          ctx.strokeStyle = `rgba(${segStr}, ${(ratio * 0.72).toFixed(2)})`;
          ctx.lineWidth = ratio * (14 + pt.turn * (isFiveStar ? 14 : 8));
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(prevPt.x, prevPt.y);
          ctx.lineTo(pt.x, pt.y);
          ctx.stroke();

          // Bright white inner core line
          ctx.strokeStyle = `rgba(255, 255, 255, ${(ratio * 0.85).toFixed(2)})`;
          ctx.lineWidth = ratio * 4.2;
          ctx.beginPath();
          ctx.moveTo(prevPt.x, prevPt.y);
          ctx.lineTo(pt.x, pt.y);
          ctx.stroke();
        }

        // Dual intertwining Genshin helix energy ribbons after ignition!
        if (turnProgress > 0.05 && trail.length > 6) {
          for (const sign of [-1, 1]) {
            ctx.beginPath();
            for (let i = 0; i < trail.length; i++) {
              const pt = trail[i];
              const ratio = i / trail.length;
              const wave = Math.sin(i * 0.55 - t * 28) * (16 + (isFiveStar ? 10 : 5)) * ratio * pt.turn * sign;
              const rx = pt.x + pt.nx * wave;
              const ry = pt.y + pt.ny * wave;
              if (i === 0) ctx.moveTo(rx, ry);
              else ctx.lineTo(rx, ry);
            }
            ctx.strokeStyle = `rgba(${coreStr}, ${(0.78 * turnProgress).toFixed(2)})`;
            ctx.lineWidth = isFiveStar ? 2.6 : 1.9;
            ctx.stroke();
          }
        }

        // Draw stardust motes
        for (let i = stardust.length - 1; i >= 0; i--) {
          const p = stardust[i];
          p.x += p.vx;
          p.y += p.vy;
          p.life -= 0.026;
          if (p.life <= 0) {
            stardust.splice(i, 1);
            continue;
          }
          if (p.isStar) {
            drawFourPointStar(ctx, p.x, p.y, p.size * p.life * 1.4, `rgba(${p.color}, ${p.life.toFixed(2)})`);
          } else {
            ctx.fillStyle = `rgba(${p.color}, ${p.life.toFixed(2)})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * p.life * 0.65, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Dramatic Ignition Shockwave Ring right when color turns!
        if (t >= IGNITION_T && t <= IGNITION_T + 0.24) {
          const it = (t - IGNITION_T) / 0.24;
          const ignR = 14 + it * (isFiveStar ? 165 : 120);
          ctx.strokeStyle = `rgba(${coreStr}, ${(1 - it).toFixed(2)})`;
          ctx.lineWidth = (1 - it) * (isFiveStar ? 7 : 4.5);
          ctx.beginPath();
          ctx.arc(mx, my, ignR, 0, Math.PI * 2);
          ctx.stroke();

          // Horizontal anamorphic lens flare at ignition
          const flareW = (1 - it) * w * (isFiveStar ? 0.95 : 0.65);
          const flareGrad = ctx.createLinearGradient(mx - flareW / 2, my, mx + flareW / 2, my);
          flareGrad.addColorStop(0, 'rgba(255,255,255,0)');
          flareGrad.addColorStop(0.5, `rgba(${coreStr}, ${(1 - it) * 0.95})`);
          flareGrad.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = flareGrad;
          ctx.fillRect(mx - flareW / 2, my - 3, flareW, 6);
        }

        // Meteor head volumetric halo + rotating 4-point star
        const headScale = 1 + turnProgress * (isFiveStar ? 0.72 : 0.42);
        const haloR = 72 * headScale;
        const halo = ctx.createRadialGradient(mx, my, 2, mx, my, haloR);
        halo.addColorStop(0, '#ffffff');
        halo.addColorStop(0.22, `rgb(${coreStr})`);
        halo.addColorStop(0.52, `rgba(${glowStr}, 0.55)`);
        halo.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(mx, my, haloR, 0, Math.PI * 2);
        ctx.fill();

        drawFourPointStar(ctx, mx, my, 26 * headScale, '#ffffff');
        if (isFiveStar && turnProgress > 0.2) {
          ctx.save();
          ctx.translate(mx, my);
          ctx.rotate(Math.PI / 4 + t * 2);
          drawFourPointStar(ctx, 0, 0, 18 * headScale, `rgba(255, 224, 128, ${(turnProgress * 0.9).toFixed(2)})`);
          ctx.restore();
        }
      } else {
        // Phase 3: Steep Camera Dive & Supernova Impact!
        const bt = (t - DIVE_T) / (1 - DIVE_T);
        const cx = p3.x;
        const cy = p3.y;

        if (burstParticles.length === 0) {
          const count = isFiveStar ? 95 : 64;
          for (let i = 0; i < count; i++) {
            const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.22;
            const speed = (Math.random() * 8.5 + 2.8) * (isFiveStar ? 1.38 : 1.05);
            burstParticles.push({
              x: cx,
              y: cy,
              vx: Math.cos(a) * speed,
              vy: Math.sin(a) * speed,
              size: Math.random() * 5.2 + 2,
              isStar: Math.random() < 0.45
            });
          }
        }

        // Radial anime speed-lines rushing outward
        ctx.save();
        for (const sl of speedLines) {
          const r1 = sl.inner + bt * 95;
          const r2 = r1 + sl.len * (0.4 + bt * 0.9);
          ctx.strokeStyle = `rgba(${coreStr}, ${((1 - bt * 0.5) * 0.65).toFixed(2)})`;
          ctx.lineWidth = sl.width;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(sl.angle) * r1, cy + Math.sin(sl.angle) * r1);
          ctx.lineTo(cx + Math.cos(sl.angle) * r2, cy + Math.sin(sl.angle) * r2);
          ctx.stroke();
        }
        ctx.restore();

        // Triple expanding Genshin shockwave rings
        const ringDelays = [0, 0.14, 0.28];
        for (const d of ringDelays) {
          const rt = Math.max(0, Math.min(1, (bt - d) / (1 - d)));
          if (rt > 0) {
            const rr = rt * Math.max(w, h) * 0.88;
            ctx.strokeStyle = `rgba(${glowStr}, ${((1 - rt) * 0.92).toFixed(2)})`;
            ctx.lineWidth = (1 - rt) * (isFiveStar ? 16 : 11);
            ctx.beginPath();
            ctx.arc(cx, cy, rr, 0, Math.PI * 2);
            ctx.stroke();
          }
        }

        // Blinding central supernova bloom
        const bloomR = 80 + Math.pow(bt, 1.35) * Math.max(w, h) * 1.18;
        const bloom = ctx.createRadialGradient(cx, cy, 0, cx, cy, bloomR);
        bloom.addColorStop(0, '#ffffff');
        bloom.addColorStop(0.28, `rgba(${coreStr}, 0.96)`);
        bloom.addColorStop(0.62, `rgba(${glowStr}, 0.72)`);
        bloom.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = bloom;
        ctx.fillRect(0, 0, w, h);

        // Starlight burst particles
        for (const p of burstParticles) {
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.985;
          p.vy *= 0.985;
          const alpha = Math.max(0, 1 - bt * 0.65);
          if (p.isStar) {
            drawFourPointStar(ctx, p.x, p.y, p.size * 1.5, `rgba(255, 252, 238, ${alpha.toFixed(2)})`);
          } else {
            ctx.fillStyle = `rgba(255, 250, 232, ${alpha.toFixed(2)})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * (1 - bt * 0.35), 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Giant spinning celestial cross-star
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(bt * 0.65);
        drawFourPointStar(ctx, 0, 0, 56 + bt * 190, '#ffffff');
        ctx.rotate(Math.PI / 4);
        drawFourPointStar(ctx, 0, 0, 32 + bt * 125, `rgba(${coreStr}, 0.9)`);
        ctx.restore();
      }

      if (t < 1) {
        rafId = requestAnimationFrame(drawFrame);
      } else {
        finish();
      }
    }

    rafId = requestAnimationFrame(drawFrame);
  }

  function drawFourPointStar(ctx, cx, cy, size, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx, cy - size);
    ctx.quadraticCurveTo(cx + size * 0.14, cy - size * 0.14, cx + size, cy);
    ctx.quadraticCurveTo(cx + size * 0.14, cy + size * 0.14, cx, cy + size);
    ctx.quadraticCurveTo(cx - size * 0.14, cy + size * 0.14, cx - size, cy);
    ctx.quadraticCurveTo(cx - size * 0.14, cy - size * 0.14, cx, cy - size);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  /* =========================================================
     8. REVEAL MODAL + CELEBRATION PARTICLES
     ========================================================= */
  let revealAnimId = null;

  function startRevealParticles(isFiveStar) {
    const canvas = els.revealParticles;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = isFiveStar
      ? ['#ffe484', '#ffb732', '#ffffff', '#fff2bd']
      : ['#e1b8ff', '#b56bff', '#ffffff', '#8be0ff'];

    const sparks = Array.from({ length: isFiveStar ? 74 : 50 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 3.1 + 1.1,
      vy: -(Math.random() * 0.9 + 0.35),
      vx: (Math.random() - 0.5) * 0.55,
      color: colors[Math.floor(Math.random() * colors.length)],
      phase: Math.random() * Math.PI * 2,
      isDiamond: Math.random() < 0.36
    }));

    function loop() {
      ctx.clearRect(0, 0, w, h);
      for (const s of sparks) {
        s.phase += 0.045;
        s.y += s.vy;
        s.x += s.vx + Math.sin(s.phase) * 0.35;
        if (s.y < -14) {
          s.y = h + 14;
          s.x = Math.random() * w;
        }
        const a = 0.35 + 0.6 * (0.5 + 0.5 * Math.sin(s.phase));
        ctx.globalAlpha = a;
        if (s.isDiamond) {
          drawFourPointStar(ctx, s.x, s.y, s.r * 2.4, s.color);
        } else {
          ctx.fillStyle = s.color;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      revealAnimId = requestAnimationFrame(loop);
    }

    if (revealAnimId) cancelAnimationFrame(revealAnimId);
    revealAnimId = requestAnimationFrame(loop);
  }

  function showRevealModal(prize, playSound = true) {
    const isFiveStar = prize.rarity === 5;
    const isFreshDrop = isSpinning;

    // Reset animation classes cleanly so silhouette + slash + flash replay every drop
    els.revealModal.classList.remove('hidden', 'theme-4', 'theme-5', 'play-entrance', 'instant-view');
    void els.revealModal.offsetWidth;
    els.revealModal.classList.add(
      isFiveStar ? 'theme-5' : 'theme-4',
      isFreshDrop ? 'play-entrance' : 'instant-view'
    );

    els.revealNewBadge.classList.toggle('hidden', !isFreshDrop);
    els.revealRarityPill.textContent = isFiveStar
      ? '✦ ЛЕГЕНДАРНЫЙ ДАР • 5★ ✦'
      : '✦ ЭПИЧЕСКИЙ ДАР • 4★ ✦';

    els.revealImg.src = prize.image;
    els.revealImg.alt = prize.name;
    els.revealTitle.textContent = prize.name;
    els.revealQuote.textContent = prize.quote;

    els.revealStars.innerHTML = '';
    const baseDelay = isFreshDrop ? 0.48 : 0.05;
    for (let i = 0; i < prize.rarity; i++) {
      const span = document.createElement('span');
      span.className = 'reveal-star';
      span.textContent = '★';
      span.style.animationDelay = `${baseDelay + i * 0.115}s`;
      els.revealStars.appendChild(span);
    }

    els.claimBtn.querySelector('span').textContent = isFreshDrop
      ? 'Забрать подарок'
      : 'Закрыть';

    startRevealParticles(isFiveStar);
    if (playSound) {
      sfx.playReveal(isFiveStar);
    }
  }

  function closeRevealModal() {
    sfx.playClick();
    els.revealModal.classList.add('hidden');
    if (revealAnimId) {
      cancelAnimationFrame(revealAnimId);
      revealAnimId = null;
    }

    if (isSpinning) {
      isSpinning = false;
      els.bannerCard.classList.remove('spinning');
      els.rouletteFrame.classList.remove('lock-4', 'lock-5');
      els.spinBtn.classList.remove('is-spinning');
      updateStaticUI();
      renderIdleReel();
    }
  }

  /* =========================================================
     9. DETAILS MODAL (FULL PRIZE POOL)
     ========================================================= */
  function buildDetailsModal() {
    const groups = [
      { rarity: 5, label: '★★★★★ Легендарные призы (5★)', cls: 'r5' },
      { rarity: 4, label: '★★★★ Эпические призы (4★)', cls: 'r4' },
      { rarity: 3, label: '★★★ Обычные и весёлые (3★)', cls: 'r3' }
    ];

    els.detailsBody.innerHTML = groups
      .map((g) => {
        const items = ALL_ITEMS.filter((item) => item.rarity === g.rarity);
        const chips = items
          .map(
            (it) => `<span class="pool-chip ${g.cls}"><span>${it.emoji}</span><span>${it.name}</span></span>`
          )
          .join('');
        return `
          <div>
            <div class="pool-group-title ${g.cls}">${g.label}</div>
            <div class="pool-grid">${chips}</div>
          </div>
        `;
      })
      .join('');
  }

  /* =========================================================
     10. UI SYNC & HIDDEN SNOWFLAKE RESET
     ========================================================= */
  function updateSoundUI() {
    els.soundOnIcon.classList.toggle('hidden', !state.soundEnabled);
    els.soundOffIcon.classList.toggle('hidden', state.soundEnabled);
  }

  function updateStaticUI() {
    const spinsLeft = Math.max(0, TOTAL_SPINS - state.usedSpins);
    els.spinsCountText.textContent = String(spinsLeft);
    els.santaSpeech.textContent = SANTA_SPEECHES[spinsLeft];

    // Update Won Gifts 3-slot tray
    const slots = els.giftsTray.querySelectorAll('.gift-slot');
    const roman = ['I', 'II', 'III'];

    slots.forEach((slotEl, idx) => {
      const wonId = state.wonIds[idx];
      if (wonId && PRIZES[wonId]) {
        const p = PRIZES[wonId];
        slotEl.disabled = false;
        slotEl.className = `gift-slot filled rarity-${p.rarity}`;
        slotEl.innerHTML = `
          <img class="gift-slot-thumb" src="${p.image}" alt="" draggable="false" />
          <div class="gift-slot-info">
            <span class="gift-slot-stars">${'★'.repeat(p.rarity)}</span>
            <span class="gift-slot-name">${p.shortName}</span>
          </div>
        `;
        slotEl.onclick = () => {
          if (isSpinning) return;
          sfx.playClick();
          showRevealModal(p, false);
        };
      } else {
        slotEl.disabled = true;
        slotEl.className = 'gift-slot empty';
        slotEl.innerHTML = `
          <span class="slot-index">${roman[idx]}</span>
          <span class="slot-placeholder">✦</span>
          <span class="slot-label">Подарок ${idx + 1}</span>
        `;
        slotEl.onclick = null;
      }
    });

    // Update Spin Button
    if (!isSpinning) {
      if (spinsLeft > 0) {
        els.spinBtn.disabled = false;
        els.spinBtn.classList.remove('is-done', 'is-spinning');
        els.spinBtnLabel.textContent = 'Помолиться ×1';
        els.spinBtnSubText.textContent = `Осталось круток: ${spinsLeft}`;
        els.rouletteStatus.textContent = 'ЗВЁЗДНАЯ РУЛЕТКА';
      } else {
        els.spinBtn.disabled = true;
        els.spinBtn.classList.remove('is-spinning');
        els.spinBtn.classList.add('is-done');
        els.spinBtnLabel.textContent = 'Все 3 подарка получены! 🎄';
        els.spinBtnSubText.textContent = 'Доступных круток больше нет';
        els.rouletteStatus.textContent = 'С НОВЫМ ГОДОМ! ✦';
      }
    }
  }

  function handleSecretReset() {
    if (isSpinning) return;

    // Subtle visual confirmation on the corner snowflake only
    els.secretResetBtn.classList.remove('reset-pulse');
    void els.secretResetBtn.offsetWidth;
    els.secretResetBtn.classList.add('reset-pulse');
    setTimeout(() => els.secretResetBtn.classList.remove('reset-pulse'), 650);

    // Guarantee a DIFFERENT order of the first 2 prizes while keeping headphones ALWAYS 3rd!
    state.orderVariant = state.orderVariant === 0 ? 1 : 0;
    state.usedSpins = 0;
    state.wonIds = [];
    saveState();

    sfx.playResetChime();
    els.rouletteFrame.classList.remove('lock-4', 'lock-5');
    updateStaticUI();
    renderIdleReel();
  }

  /* =========================================================
     11. EVENT LISTENERS & BOOTSTRAP
     ========================================================= */
  els.spinBtn.addEventListener('click', startSpin);
  els.claimBtn.addEventListener('click', closeRevealModal);

  els.secretResetBtn.addEventListener('click', handleSecretReset);

  els.soundBtn.addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    saveState();
    updateSoundUI();
    if (state.soundEnabled) sfx.playClick();
  });

  els.detailsBtn.addEventListener('click', () => {
    sfx.playClick();
    els.detailsModal.classList.remove('hidden');
  });

  els.closeDetailsBtn.addEventListener('click', () => {
    sfx.playClick();
    els.detailsModal.classList.add('hidden');
  });

  els.detailsModal.addEventListener('click', (e) => {
    if (e.target === els.detailsModal) {
      els.detailsModal.classList.add('hidden');
    }
  });

  // Preload winning prize artwork immediately so reveal is instant on iPhone
  Object.values(PRIZES).forEach((p) => {
    const img = new Image();
    img.src = p.image;
  });

  // Initialize
  buildDetailsModal();
  updateSoundUI();
  updateStaticUI();
  initAmbientCanvas();
  renderIdleReel();
})();
