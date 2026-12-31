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
      quote: '«Настоящая новогодняя классика! Баунти, имбирный Ritter Sport, рачки, шипучка и ещё гора вкусностей — чтобы год был сладким!» — Дед Мороз'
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
      // Ethereal rising shimmer
      const shimmer = isFiveStar
        ? [392.0, 493.88, 587.33, 739.99, 880.0, 1174.66, 1567.98]
        : [329.63, 392.0, 493.88, 659.25, 783.99, 987.77];
      shimmer.forEach((freq, i) => {
        this.tone(freq, now + i * 0.16, 0.85, 'sine', 0.065);
        this.tone(freq * 2, now + i * 0.16 + 0.03, 0.45, 'triangle', 0.025);
      });
      // Burst chord around 1.45s
      const burst = now + 1.45;
      const chord = isFiveStar
        ? [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5]
        : [293.66, 369.99, 440.0, 587.33, 880.0];
      chord.forEach((freq) => {
        this.tone(freq, burst, 1.35, 'triangle', 0.075);
      });
    }

    playReveal(isFiveStar) {
      if (!this.ctx || !state.soundEnabled) return;
      const now = this.ctx.currentTime;
      const starCount = isFiveStar ? 5 : 4;
      const scale = isFiveStar
        ? [523.25, 659.25, 783.99, 987.77, 1318.51]
        : [440.0, 554.37, 659.25, 880.0];
      for (let i = 0; i < starCount; i++) {
        this.tone(scale[i], now + 0.12 + i * 0.11, 0.65, 'sine', 0.09);
        this.tone(scale[i] * 2, now + 0.13 + i * 0.11, 0.35, 'triangle', 0.03);
      }
      // Lush final bell chord
      const finale = now + 0.15 + starCount * 0.11;
      const chord = isFiveStar
        ? [261.63, 392.0, 523.25, 659.25, 783.99, 1046.5]
        : [220.0, 329.63, 440.0, 554.37, 659.25];
      chord.forEach((f) => this.tone(f, finale, 1.4, 'sine', 0.065));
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

    // Dramatic near-miss neighbors so the player sees tempting & funny items right next to the winner!
    const nearMissSets = [
      [DECOY_MAP.iphone18, DECOY_MAP.grandpa_kiss, DECOY_MAP.ny_mood, DECOY_MAP.watermelon],
      [DECOY_MAP.bitcoin, DECOY_MAP.liver_pancake, DECOY_MAP.watermelon, DECOY_MAP.ny_mood],
      [DECOY_MAP.cash200k, DECOY_MAP.grandpa_kiss, DECOY_MAP.iphone18, DECOY_MAP.liver_pancake]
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
    // Slight realistic landing offset inside winning card (±20px)
    const jitter = (Math.random() - 0.5) * 38;
    const targetOffset = winIndex * CARD_STEP + CARD_WIDTH / 2 - viewportCenter + jitter;

    const DURATION = 4700;
    const startTime = performance.now();
    let lastPassedIndex = -1;

    function easeOutQuintic(t) {
      return 1 - Math.pow(1 - t, 4.35);
    }

    function animateSpin(now) {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / DURATION);
      const eased = easeOutQuintic(progress);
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
     7. GENSHIN IMPACT WISH METEOR CUTSCENE
     ========================================================= */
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

    // Background stars
    const bgStars = Array.from({ length: 110 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.8 + 0.4,
      a: Math.random() * 0.7 + 0.2
    }));

    const trail = [];
    const burstParticles = [];
    let finished = false;
    let rafId = null;

    const TOTAL_MS = 2350;
    const BURST_T = 0.62;
    const startTime = performance.now();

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
      }, 240);
    }

    els.skipCutsceneBtn.onclick = () => {
      finish();
    };

    function drawFrame(now) {
      if (finished) return;
      const t = Math.min(1, (now - startTime) / TOTAL_MS);

      // Deep sky gradient shifting slightly to gold/purple at burst
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#040819');
      sky.addColorStop(0.55, '#0c183c');
      sky.addColorStop(1, '#192a5c');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Stars
      for (const s of bgStars) {
        ctx.fillStyle = `rgba(255, 250, 236, ${s.a})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Curved Genshin meteor path (top-right -> sweeping center-left -> diving into center burst)
      const p0 = { x: w * 0.92, y: h * 0.08 };
      const p1 = { x: w * 0.16, y: h * 0.28 };
      const p2 = { x: w * 0.5, y: h * 0.48 };

      const mt = Math.min(1, t / BURST_T);
      const easeM = 1 - Math.pow(1 - mt, 2.2);
      const inv = 1 - easeM;
      const mx = inv * inv * p0.x + 2 * inv * easeM * p1.x + easeM * easeM * p2.x;
      const my = inv * inv * p0.y + 2 * inv * easeM * p1.y + easeM * easeM * p2.y;

      // Color shifts from blue-white to violet (4★) or blazing gold (5★)
      const colorShift = Math.max(0, Math.min(1, (t - 0.34) / 0.25));
      const coreColor = isFiveStar
        ? (colorShift > 0.35 ? '#ffd452' : '#9ee5ff')
        : (colorShift > 0.35 ? '#cf82ff' : '#9ee5ff');
      const glowRGB = isFiveStar
        ? (colorShift > 0.35 ? '255, 194, 58' : '125, 215, 255')
        : (colorShift > 0.35 ? '194, 110, 255' : '125, 215, 255');

      if (t <= BURST_T) {
        trail.push({ x: mx, y: my, r: 7 + colorShift * 5, alpha: 1 });
        if (trail.length > 36) trail.shift();

        // Draw glowing comet tail
        for (let i = 0; i < trail.length; i++) {
          const pt = trail[i];
          const ratio = i / trail.length;
          ctx.fillStyle = `rgba(${glowRGB}, ${(ratio * 0.55).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.r * ratio * 1.4, 0, Math.PI * 2);
          ctx.fill();
        }

        // Outer meteor halo
        const halo = ctx.createRadialGradient(mx, my, 2, mx, my, 58 + colorShift * 35);
        halo.addColorStop(0, '#ffffff');
        halo.addColorStop(0.25, coreColor);
        halo.addColorStop(0.6, `rgba(${glowRGB}, 0.35)`);
        halo.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(mx, my, 92, 0, Math.PI * 2);
        ctx.fill();

        // Four-point Genshin star head
        drawFourPointStar(ctx, mx, my, 24 + colorShift * 14, '#ffffff');
      } else {
        // Supernova burst phase!
        const bt = (t - BURST_T) / (1 - BURST_T);

        if (burstParticles.length === 0) {
          const count = isFiveStar ? 70 : 48;
          for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
            const speed = (Math.random() * 5.5 + 2.2) * (isFiveStar ? 1.3 : 1.0);
            burstParticles.push({
              x: p2.x,
              y: p2.y,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              size: Math.random() * 4 + 1.8
            });
          }
        }

        // Expanding shockwave ring
        const ringR = bt * Math.max(w, h) * 0.72;
        ctx.strokeStyle = `rgba(${glowRGB}, ${(1 - bt) * 0.9})`;
        ctx.lineWidth = (1 - bt) * (isFiveStar ? 14 : 9);
        ctx.beginPath();
        ctx.arc(p2.x, p2.y, ringR, 0, Math.PI * 2);
        ctx.stroke();

        // Radiant center bloom
        const bloomR = 60 + bt * Math.max(w, h) * 0.85;
        const bloom = ctx.createRadialGradient(p2.x, p2.y, 0, p2.x, p2.y, bloomR);
        bloom.addColorStop(0, '#ffffff');
        bloom.addColorStop(0.35, `rgba(${glowRGB}, 0.85)`);
        bloom.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = bloom;
        ctx.fillRect(0, 0, w, h);

        // Starlight burst particles
        for (const p of burstParticles) {
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.985;
          p.vy *= 0.985;
          ctx.fillStyle = `rgba(255, 250, 232, ${(1 - bt * 0.7).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (1 - bt * 0.4), 0, Math.PI * 2);
          ctx.fill();
        }

        drawFourPointStar(ctx, p2.x, p2.y, 44 + bt * 120, '#ffffff');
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

    const sparks = Array.from({ length: isFiveStar ? 56 : 38 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 2.8 + 1.1,
      vy: -(Math.random() * 0.8 + 0.35),
      vx: (Math.random() - 0.5) * 0.5,
      color: colors[Math.floor(Math.random() * colors.length)],
      phase: Math.random() * Math.PI * 2
    }));

    function loop() {
      ctx.clearRect(0, 0, w, h);
      for (const s of sparks) {
        s.phase += 0.04;
        s.y += s.vy;
        s.x += s.vx + Math.sin(s.phase) * 0.3;
        if (s.y < -10) {
          s.y = h + 10;
          s.x = Math.random() * w;
        }
        ctx.globalAlpha = 0.4 + 0.55 * (0.5 + 0.5 * Math.sin(s.phase));
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      revealAnimId = requestAnimationFrame(loop);
    }

    if (revealAnimId) cancelAnimationFrame(revealAnimId);
    revealAnimId = requestAnimationFrame(loop);
  }

  function showRevealModal(prize, playSound = true) {
    const isFiveStar = prize.rarity === 5;
    els.revealModal.classList.remove('hidden', 'theme-4', 'theme-5');
    els.revealModal.classList.add(isFiveStar ? 'theme-5' : 'theme-4');

    els.revealRarityPill.textContent = isFiveStar
      ? '✦ ЛЕГЕНДАРНЫЙ ДАР • 5★ ✦'
      : '✦ ЭПИЧЕСКИЙ ДАР • 4★ ✦';

    els.revealImg.src = prize.image;
    els.revealImg.alt = prize.name;
    els.revealTitle.textContent = prize.name;
    els.revealQuote.textContent = prize.quote;

    els.revealStars.innerHTML = '';
    for (let i = 0; i < prize.rarity; i++) {
      const span = document.createElement('span');
      span.className = 'reveal-star';
      span.textContent = '★';
      span.style.animationDelay = `${0.12 + i * 0.1}s`;
      els.revealStars.appendChild(span);
    }

    els.claimBtn.querySelector('span').textContent = isSpinning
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
