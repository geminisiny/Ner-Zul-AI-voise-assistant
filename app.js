(() => {
  'use strict';

  /* =========================================================
     1. PRIZE POOL CONFIGURATION
     ========================================================= */
  const PRIZES = {
    blanket: {
      id: 'blanket',
      name: 'Тёплый плед, светящийся в темноте',
      shortName: 'Тёплый плед',
      rarity: 4,
      image: 'assets/prize_blanket.jpg',
      emoji: '🌌',
      quote: '«Пусть зимними вечерами тебя согревает тёплый уютный плед, а волшебные олени тихо светятся в темноте!» — Дед Мороз'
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
    surprise: {
      id: 'surprise',
      name: 'Маленький сюрприз',
      shortName: 'Маленький сюрприз',
      rarity: 5,
      image: 'assets/prize_surprise.jpg?v=4',
      emoji: '🎁',
      quote: '«Небольшая полезная коробочка-сюрприз — точно пригодится в новом году! Осталось только её найти… С Новым Годом!» — Дед Мороз'
    },
    grandpa_kiss: {
      id: 'grandpa_kiss',
      name: 'Поцелуй с дедом',
      shortName: 'Поцелуй с дедом',
      rarity: 3,
      revealRarity: 5,
      isBonus: true,
      image: 'assets/items/grandpa_kiss.jpg',
      emoji: '💋',
      quote: '«Ха-ха, попалась! Никаких отговорок — Дед Мороз ждёт свой новогодний поцелуй прямо сейчас! С Новым Годом!» — Дед Мороз'
    }
  };

  const DECOY_ITEMS = [
    // 5★ Legendary temptations & iconic jokes
    { id: 'salary', name: 'Зарплата', rarity: 5, image: 'assets/items/salary.jpg' },
    { id: 'cat_rice', name: 'Рис с запахом кошечки', rarity: 5, image: 'assets/items/cat_rice.jpg' },
    { id: 'rubtsovskaya_flat', name: 'Трёхкомнатная квартира на Рубцовской 10Б', rarity: 5, image: 'assets/items/rubtsovskaya_flat.jpg' },
    { id: 'wb_unlim', name: 'Безлимит на Wildberries на 1 день', rarity: 5, image: 'assets/items/wb_unlim.jpg' },
    { id: 'cat_tygidyk', name: 'Кишовий тыгыдык в 3 ночи', rarity: 5, image: 'assets/items/cat_tygidyk.jpg' },
    { id: 'king_fri', name: 'Кинг Фри MAXX', rarity: 5, image: 'assets/items/king_fri.jpg' },
    { id: 'iphone18', name: 'iPhone 18 512 GB', rarity: 5, image: 'assets/items/iphone18.jpg?v=4' },
    { id: 'bitcoin', name: '1 Bitcoin', rarity: 5, image: 'assets/items/bitcoin.jpg' },
    { id: 'cash200k', name: '200 000 рублей', rarity: 5, image: 'assets/items/cash200k.jpg' },
    { id: 'japan', name: 'Путешествие в Японию', rarity: 5, image: 'assets/items/japan.jpg' },
    { id: 'porsche', name: 'Porsche 911', rarity: 5, image: 'assets/items/porsche.jpg' },
    { id: 'macbook', name: 'MacBook Pro M6', rarity: 5, image: 'assets/items/macbook.jpg' },

    // 4★ Epic & fun medium prizes
    { id: 'magnesium_b6', name: 'Магний Б6', rarity: 4, image: 'assets/items/magnesium_b6.jpg?v=4' },
    { id: 'yandex_go', name: 'Сертификат Яндекс Go на 10 000 рублей', rarity: 4, image: 'assets/items/yandex_go.jpg' },
    { id: 'nerve_cells', name: 'Нервные клетки (1000 штук)', rarity: 4, image: 'assets/items/nerve_cells.jpg' },
    { id: 'ny_mood', name: 'Новогоднее настроение', rarity: 4, image: 'assets/items/ny_mood.jpg' },
    { id: 'primogems', name: '100 000 Примогемов', rarity: 4, image: 'assets/items/primogems.jpg' },
    { id: 'ps6', name: 'PlayStation 6', rarity: 4, image: 'assets/items/ps6.jpg' },
    { id: 'coffee', name: 'Кофемашина', rarity: 4, image: 'assets/items/coffee.jpg' },
    { id: 'spa', name: 'Сертификат в SPA', rarity: 4, image: 'assets/items/spa.jpg' },
    { id: 'sushi', name: 'Годовой запас суши', rarity: 4, image: 'assets/items/sushi.jpg' },
    { id: 'robot', name: 'Робот-пылесос', rarity: 4, image: 'assets/items/robot.jpg' },

    // 3★ Rare & hilarious options
    { id: 'crab_salad', name: 'Прошлогодний крабовый (с чипсами) салат', rarity: 3, image: 'assets/items/crab_salad.jpg' },
    { id: 'mentos_cherry', name: 'Жвачка Mentos вишнёвый', rarity: 3, image: 'assets/items/mentos_cherry.jpg' },
    { id: 'worn_socks', name: 'Один раз ношеные носки', rarity: 3, image: 'assets/items/worn_socks.jpg' },
    { id: 'free_delivery', name: 'Бесплатная доставка при заказе от 99 999 ₽', rarity: 3, image: 'assets/items/free_delivery.jpg' },
    { id: 'knee_crunch', name: 'Хруст коленок', rarity: 3, image: 'assets/items/knee_crunch.jpg' },
    { id: 'watermelon', name: 'Арбуз', rarity: 3, image: 'assets/items/watermelon.jpg' },
    { id: 'grandpa_kiss', name: 'Поцелуй с дедом', rarity: 3, image: 'assets/items/grandpa_kiss.jpg' },
    { id: 'liver_pancake', name: 'Печёночный оладушек', rarity: 3, image: 'assets/items/liver_pancake.jpg' },
    { id: 'shawarma', name: 'Огромная шаурма', rarity: 3, image: 'assets/items/shawarma.jpg' },
    { id: 'tangerines', name: 'Килограмм мандаринов', rarity: 3, image: 'assets/items/tangerines.jpg' },
    { id: 'buckwheat', name: 'Пачка гречки', rarity: 3, image: 'assets/items/buckwheat.jpg' },
    { id: 'slipper', name: 'Один левый тапок', rarity: 3, image: 'assets/items/slipper.jpg' },
    { id: 'bagofbags', name: 'Пакет с пакетами', rarity: 3, image: 'assets/items/bagofbags.jpg' },
    { id: 'emptybox', name: 'Пустая коробка от iPhone', rarity: 3, image: 'assets/items/emptybox.jpg' },
    { id: 'tram', name: 'Билет на трамвай', rarity: 3, image: 'assets/items/tram.jpg' },
    { id: 'bubblewrap', name: 'Рулон пупырки', rarity: 3, image: 'assets/items/bubblewrap.jpg' },
    { id: 'magnet', name: 'Магнитик на холодильник', rarity: 3, image: 'assets/items/magnet.jpg' }
  ];

  const ALL_ITEMS = [
    PRIZES.surprise,
    PRIZES.blanket,
    PRIZES.sweets,
    ...DECOY_ITEMS
  ];

  const DECOY_MAP = Object.fromEntries(DECOY_ITEMS.map((item) => [item.id, item]));

  // Two guaranteed orders; "Маленький сюрприз" is ALWAYS 3rd (last)
  const PRIZE_ORDERS = [
    ['blanket', 'sweets', 'surprise'],
    ['sweets', 'blanket', 'surprise']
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
  const STORAGE_KEY = 'santa_genshin_roulette_v2';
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
        const finaleShown = Boolean(parsed.finaleShown);
        const bonusUnlocked = Boolean(parsed.bonusUnlocked);
        const bonusUsed = Boolean(parsed.bonusUsed);
        return { orderVariant, usedSpins, wonIds, soundEnabled, finaleShown, bonusUnlocked, bonusUsed };
      }
    } catch (_) {
      // Ignore storage errors (private browsing)
    }
    return {
      orderVariant: 0,
      usedSpins: 0,
      wonIds: [],
      soundEnabled: true,
      finaleShown: false,
      bonusUnlocked: false,
      bonusUsed: false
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
  let isClaiming = false;
  let pendingSlotIndex = -1;
  let activeRevealPrize = null;
  let activeIdleAnim = null;
  let finaleTimerId = null;
  let bonusTimerId = null;
  let finaleDeferredUntilClose = false;
  let finaleAnimId = null;

  function getSpinsLeft() {
    if (state.usedSpins < TOTAL_SPINS) {
      return TOTAL_SPINS - state.usedSpins;
    }
    return (state.bonusUnlocked && !state.bonusUsed) ? 1 : 0;
  }

  /* =========================================================
     3. HAPTIC ENGINE + GENSHIN-STYLE "В ЛЕСУ РОДИЛАСЬ ЁЛОЧКА" BGM
     ========================================================= */
  class GenshinYolochkaBGM {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.reverbIn = null;
      this.isPlaying = false;
      this.timerId = null;
      this.eventIndex = 0;
      this.nextEventTime = 0;
      this.loopCount = 0;
      this.fadeStartPerf = 0;
      this.fadeDurationMs = 3000;
      this.fadeFromVol = 0;
      this.fadeToVol = 0;
      this.currentVol = 0;
      this.fadeRafId = null;
      this.isDucked = false;

      // Extended chromatic pitch table (for lush maj9, m9, Fm6 borrowed nostalgia chords!)
      this.N = {
        C2: 65.41, D2: 73.42, E2: 82.41, F2: 87.31, G2: 98.00, A2: 110.00, B2: 123.47,
        C3: 130.81, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.00, G3: 196.00, Ab3: 207.65, A3: 220.00, Bb3: 233.08, B3: 246.94,
        C4: 261.63, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.00, Ab4: 415.30, A4: 440.00, Bb4: 466.16, B4: 493.88,
        C5: 523.25, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Ab5: 830.61, A5: 880.00, Bb5: 932.33, B5: 987.77,
        C6: 1046.50, D6: 1174.66, E6: 1318.51, F6: 1396.91, G6: 1567.98, A6: 1760.00, B6: 1975.53
      };

      // Lyrical Yu-Peng Chen / Dragonspine reharmonization of "В лесу родилась ёлочка"!
      // Each event has organic duration `d` (in beats, with natural rubato!),
      // optional melody note `m`, grace note `gr`, expressive velocity `v`,
      // flowing harp arpeggio `harp`, warm chamber strings `pad`, and delicate flute/violin counter-note `cnt`.
      this.BEAT = 0.56; // Tender lyrical ballad tempo (~107 eighth-feel / breathing rubato)
      this.events = [
        // ---- Tender snowy intro harp ripple (4 beats) ----
        { d: 1.0, harp: ['C3', 'G3', 'D4', 'E4'], pad: ['C3', 'G3', 'B3', 'E4'], cnt: 'E5' },
        { d: 1.0, harp: ['B4', 'G4', 'E4'], m: null },
        { d: 1.0, harp: ['F3', 'C4', 'G4', 'A4'], pad: ['F3', 'C4', 'E4', 'A4'], cnt: 'D5' },
        { d: 1.0, harp: ['G3', 'D4', 'A4', 'B4'], pad: ['G3', 'D4', 'F4', 'B4'] },

        // ---- Phrase 1: «В лесу родилась ёлочка» (Cmaj9 -> G/B -> Am9 -> Em7) ----
        // Lyrical rubato: soft pickup, blooming into E5 with a gentle grace note D5->E5
        { d: 0.72, m: 'G4', v: 0.68, harp: ['C3', 'G3', 'D4'], pad: ['C3', 'G3', 'B3', 'E4'] },
        { d: 0.92, m: 'E5', gr: 'D5', v: 0.95, harp: ['E4', 'B4', 'D5'] },
        { d: 0.70, m: 'E5', v: 0.78 },
        { d: 0.78, m: 'D5', v: 0.84, harp: ['B2', 'G3', 'D4', 'G4'], pad: ['B2', 'G3', 'D4', 'F4'] },
        { d: 0.84, m: 'E5', v: 0.92, harp: ['A2', 'E3', 'B3', 'E4'], pad: ['A2', 'E3', 'G3', 'B3', 'C4'] },
        { d: 0.96, m: 'C5', gr: 'D5', v: 0.86, cnt: 'E5' },
        { d: 0.78, m: 'G4', v: 0.70, harp: ['E3', 'B3', 'D4', 'G4'], pad: ['E3', 'B3', 'D4', 'G4'] },
        { d: 1.38, m: 'G4', v: 0.64, harp: ['B4', 'E5', 'D5'], cnt: 'B4' }, // lyrical breath & high answer

        // ---- Phrase 2: «В лесу она росла» (Fmaj7 -> C/E -> Dm9 -> G13sus4 -> G7) ----
        { d: 0.72, m: 'G4', v: 0.70, harp: ['F2', 'C3', 'G3', 'A3'], pad: ['F3', 'C4', 'E4', 'A4'] },
        { d: 0.92, m: 'E5', gr: 'D5', v: 0.96, harp: ['E4', 'A4', 'C5'] },
        { d: 0.72, m: 'E5', v: 0.82, harp: ['E3', 'C4', 'G4'], pad: ['E3', 'G3', 'C4', 'E4'] },
        { d: 0.84, m: 'F5', v: 0.94, harp: ['D3', 'A3', 'E4', 'F4'], pad: ['D3', 'A3', 'C4', 'F4'] },
        { d: 0.88, m: 'D5', gr: 'E5', v: 0.86, harp: ['G2', 'D3', 'A3', 'C4'], pad: ['G2', 'D3', 'F3', 'A3', 'C4'] },
        { d: 1.72, m: 'G5', gr: 'F5', v: 1.00, harp: ['G3', 'D4', 'B4', 'D5', 'F5'], pad: ['G3', 'D4', 'F4', 'B4'], cnt: 'B4' },
        { d: 0.68, harp: ['D5', 'B4', 'G4'] }, // tender harp sigh before chorus

        // ---- Phrase 3: «Зимой и летом стройная» (Fmaj9 -> G/F -> Em7 -> Am9) ----
        { d: 0.74, m: 'G5', v: 0.86, harp: ['F2', 'C3', 'G3', 'A3'], pad: ['F3', 'C4', 'E4', 'A4'] },
        { d: 0.98, m: 'A5', gr: 'G5', v: 1.00, harp: ['C4', 'E4', 'G4', 'C5'], cnt: 'C5' },
        { d: 0.72, m: 'A5', v: 0.84 },
        { d: 0.86, m: 'F5', v: 0.90, harp: ['D3', 'A3', 'E4', 'A4'], pad: ['D3', 'A3', 'C4', 'F4'] },
        { d: 0.76, m: 'F5', v: 0.82 },
        { d: 0.86, m: 'E5', gr: 'F5', v: 0.90, harp: ['E3', 'B3', 'D4', 'G4'], pad: ['E3', 'B3', 'D4', 'G4'] },
        { d: 0.84, m: 'D5', v: 0.80, harp: ['G3', 'B3', 'F4'] },
        { d: 1.24, m: 'C5', v: 0.84, harp: ['A2', 'E3', 'B3', 'E4', 'G4'], pad: ['A2', 'E3', 'G3', 'B3', 'C4'], cnt: 'G4' },

        // ---- Phrase 4: «Зелёная была» (Dm9 -> Fm6 nostalgic winter color -> Cmaj9!) ----
        { d: 0.72, m: 'G4', v: 0.68, harp: ['D3', 'A3', 'E4'], pad: ['D3', 'A3', 'C4', 'F4'] },
        { d: 0.90, m: 'E5', gr: 'D5', v: 0.90, harp: ['F4', 'A4', 'C5'] },
        { d: 0.72, m: 'E5', v: 0.78 },
        { d: 0.86, m: 'D5', v: 0.82, harp: ['F2', 'C3', 'Ab3', 'D4'], pad: ['F3', 'Ab3', 'C4', 'D4'] }, // Fm6 wistful glow!
        { d: 0.92, m: 'E5', v: 0.84, harp: ['G2', 'D3', 'G3', 'B3'], pad: ['G3', 'D4', 'F4', 'B4'] },
        { d: 1.95, m: 'C5', gr: 'B4', v: 0.88, harp: ['C3', 'G3', 'D4', 'E4', 'G4', 'B4'], pad: ['C3', 'G3', 'B3', 'D4', 'E4'], cnt: 'E5' },
        { d: 0.85, harp: ['C5', 'G4', 'D5', 'E5'] },

        // ---- Phrase 5 (Repeat Chorus, higher ethereal Dragonspine celesta shimmer!) ----
        { d: 0.74, m: 'G5', v: 0.82, hi: true, harp: ['F2', 'C3', 'G3', 'A3'], pad: ['F3', 'C4', 'E4', 'A4'] },
        { d: 1.02, m: 'A5', gr: 'G5', v: 0.96, hi: true, harp: ['C4', 'E4', 'A4', 'C5'], cnt: 'E5' },
        { d: 0.74, m: 'A5', v: 0.80, hi: true },
        { d: 0.88, m: 'F5', v: 0.86, hi: true, harp: ['D3', 'A3', 'E4', 'F4'], pad: ['D3', 'A3', 'C4', 'F4'] },
        { d: 0.76, m: 'F5', v: 0.78, hi: true },
        { d: 0.88, m: 'E5', gr: 'F5', v: 0.88, hi: true, harp: ['E3', 'B3', 'D4', 'G4'], pad: ['E3', 'B3', 'D4', 'G4'] },
        { d: 0.86, m: 'D5', v: 0.76, hi: true, harp: ['G3', 'B3', 'D4', 'F4'] },
        { d: 1.28, m: 'C5', v: 0.80, hi: true, harp: ['A2', 'E3', 'B3', 'C4', 'E4'], pad: ['A2', 'E3', 'G3', 'B3', 'C4'], cnt: 'A4' },

        // ---- Phrase 6 (Final «Зелёная была» with slow ritardando & starry fade) ----
        { d: 0.76, m: 'G4', v: 0.66, hi: true, harp: ['F2', 'C3', 'G3', 'A3'], pad: ['F3', 'C4', 'E4', 'A4'] },
        { d: 0.96, m: 'E5', gr: 'D5', v: 0.86, hi: true, harp: ['E4', 'A4', 'C5'] },
        { d: 0.78, m: 'E5', v: 0.74, hi: true },
        { d: 0.94, m: 'D5', v: 0.76, hi: true, harp: ['F2', 'C3', 'Ab3', 'D4'], pad: ['F3', 'Ab3', 'C4', 'D4'] },
        { d: 1.06, m: 'E5', v: 0.78, hi: true, harp: ['G2', 'D3', 'A3', 'B3'], pad: ['G3', 'D4', 'F4', 'B4'] },
        { d: 2.35, m: 'C5', gr: 'D5', v: 0.84, hi: true, harp: ['C3', 'G3', 'D4', 'E4', 'G4', 'B4', 'D5'], pad: ['C3', 'G3', 'B3', 'D4', 'E4'], cnt: 'G5' },
        { d: 1.40, harp: ['E5', 'D5', 'B4', 'G4'] }
      ];
    }

    initContext() {
      if (this.ctx) return true;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();

      // Master warm background volume — start at literal 0 silence!
      this.master = this.ctx.createGain();
      this.master.gain.value = 0;
      this.master.connect(this.ctx.destination);

      // Dual-tap snowy concert-hall echo (prime ratios 0.31s & 0.47s -> lush Genshin ambience!)
      this.reverbIn = this.ctx.createGain();
      this.reverbIn.gain.value = 1.0;
      this.reverbIn.connect(this.master);

      const taps = [
        { time: 0.31, fb: 0.32, wet: 0.34, lp: 1650 },
        { time: 0.47, fb: 0.28, wet: 0.28, lp: 1300 }
      ];
      taps.forEach((cfg) => {
        const d = this.ctx.createDelay(1.0);
        d.delayTime.value = cfg.time;
        const f = this.ctx.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.value = cfg.lp;
        const fb = this.ctx.createGain();
        fb.gain.value = cfg.fb;
        const w = this.ctx.createGain();
        w.gain.value = cfg.wet;

        this.reverbIn.connect(d);
        d.connect(f);
        f.connect(fb);
        fb.connect(d);
        f.connect(w);
        w.connect(this.master);
      });
      return true;
    }

    rampMasterTo(targetVol, durationMs, cubicIn = false) {
      if (!this.master) return;
      if (this.fadeRafId) {
        cancelAnimationFrame(this.fadeRafId);
        this.fadeRafId = null;
      }
      this.fadeFromVol = this.currentVol;
      this.fadeToVol = targetVol;
      this.fadeDurationMs = Math.max(50, durationMs);
      this.fadeStartPerf = performance.now();

      const step = (nowPerf) => {
        const p = Math.min(1, (nowPerf - this.fadeStartPerf) / this.fadeDurationMs);
        // Cubic perceptual fade-in sounds super gradual & whisper-soft at the start!
        const eased = cubicIn ? (p * p * p) : p;
        const v = this.fadeFromVol + (this.fadeToVol - this.fadeFromVol) * eased;
        this.currentVol = v;
        if (this.master && this.ctx) {
          this.master.gain.setValueAtTime(v, this.ctx.currentTime);
        }
        if (p < 1) {
          this.fadeRafId = requestAnimationFrame(step);
        } else {
          this.fadeRafId = null;
        }
      };

      this.fadeRafId = requestAnimationFrame(step);
    }

    startIfEnabled() {
      if (!state.soundEnabled) return;
      if (!this.initContext()) return;
      if (this.isPlaying) {
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        return;
      }

      this.isPlaying = true;
      this.currentVol = 0;
      this.master.gain.value = 0;

      const kickOff = () => {
        if (!state.soundEnabled || !this.ctx || !this.master) return;
        const now = this.ctx.currentTime;
        this.master.gain.setValueAtTime(0, now);
        this.nextEventTime = now + 0.05;
        if (!this.timerId) {
          this.timerId = setInterval(() => this.scheduler(), 80);
        }
        // Guaranteed real wall-clock 3.0-second perceptual fade-in from 0 -> 0.24
        this.rampMasterTo(this.isDucked ? 0.11 : 0.24, 3000, true);
      };

      if (this.ctx.state === 'suspended') {
        this.ctx.resume().then(kickOff).catch(() => {
          this.isPlaying = false;
        });
      } else {
        kickOff();
      }
    }

    setEnabled(enabled) {
      if (enabled) {
        if (this.isPlaying && this.ctx && this.master) {
          if (this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => {});
          }
          this.rampMasterTo(this.isDucked ? 0.11 : 0.24, 3000, true);
        } else {
          this.startIfEnabled();
        }
      } else if (this.ctx && this.master) {
        this.rampMasterTo(0, 350, false);
      }
    }

    duck(isDucked) {
      this.isDucked = isDucked;
      if (!this.ctx || !this.master || !state.soundEnabled || !this.isPlaying) return;
      // Don't interrupt an active initial 3-second fade-in!
      if (this.fadeRafId && this.fadeDurationMs >= 2500) return;
      this.rampMasterTo(isDucked ? 0.11 : 0.24, 450, false);
    }

    playFeltPianoCelesta(freq, t, dur, velocity = 0.85, sparkle = false) {
      // Warm felt-piano fundamental + soft low-passed 2nd harmonic (lyrical, never harsh!)
      const peak = 0.135 * velocity;
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, t);
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2, t);

      const g2 = this.ctx.createGain();
      g2.gain.value = sparkle ? 0.22 : 0.13;

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400 + velocity * 1400, t);
      filter.frequency.exponentialRampToValueAtTime(520, t + dur);

      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + 0.022);
      g.gain.exponentialRampToValueAtTime(peak * 0.45, t + dur * 0.35);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      osc1.connect(filter);
      osc2.connect(g2);
      g2.connect(filter);
      filter.connect(g);
      g.connect(this.reverbIn);

      osc1.start(t);
      osc2.start(t);
      osc1.stop(t + dur + 0.05);
      osc2.stop(t + dur + 0.05);

      // Subtle crystalline celesta bell halo on lyrical high phrases
      if (sparkle) {
        const bell = this.ctx.createOscillator();
        const bg = this.ctx.createGain();
        bell.type = 'sine';
        bell.frequency.setValueAtTime(freq * 2, t + 0.015);
        bg.gain.setValueAtTime(0.0001, t + 0.015);
        bg.gain.exponentialRampToValueAtTime(peak * 0.26, t + 0.03);
        bg.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.85);
        bell.connect(bg);
        bg.connect(this.reverbIn);
        bell.start(t + 0.015);
        bell.stop(t + dur * 0.9);
      }
    }

    playHarpCascade(notes, t) {
      notes.forEach((n, idx) => {
        const freq = this.N[n];
        if (!freq) return;
        const nt = t + idx * 0.085; // graceful rolled concert harp strum!
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, nt);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1450, nt);
        filter.frequency.exponentialRampToValueAtTime(420, nt + 1.5);
        g.gain.setValueAtTime(0.0001, nt);
        g.gain.exponentialRampToValueAtTime(0.048, nt + 0.018);
        g.gain.exponentialRampToValueAtTime(0.0001, nt + 1.65);
        osc.connect(filter);
        filter.connect(g);
        g.connect(this.reverbIn);
        osc.start(nt);
        osc.stop(nt + 1.7);
      });
    }

    playChamberStrings(notes, t, dur) {
      notes.forEach((n) => {
        const freq = this.N[n];
        if (!freq) return;
        // Gently detuned dual warm sine/triangle chamber pad
        [-1.8, 1.8].forEach((cents, idx) => {
          const osc = this.ctx.createOscillator();
          const filter = this.ctx.createBiquadFilter();
          const g = this.ctx.createGain();
          osc.type = idx === 0 ? 'sine' : 'triangle';
          osc.frequency.setValueAtTime(freq, t);
          osc.detune.setValueAtTime(cents, t);
          filter.type = 'lowpass';
          filter.frequency.value = 680;
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(idx === 0 ? 0.026 : 0.012, t + 0.72);
          g.gain.linearRampToValueAtTime(idx === 0 ? 0.018 : 0.008, t + Math.max(0.9, dur - 0.5));
          g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.4);
          osc.connect(filter);
          filter.connect(g);
          g.connect(this.reverbIn);
          osc.start(t);
          osc.stop(t + dur + 0.45);
        });
      });
    }

    playCounterVoice(noteName, t, dur) {
      // Soft breathy flute/violin lyrical echo voice
      const freq = this.N[noteName];
      if (!freq) return;
      const osc = this.ctx.createOscillator();
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      const g = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t + 0.14);
      // Gentle expressive vibrato
      lfo.frequency.value = 4.8;
      lfoGain.gain.value = 2.6;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      g.gain.setValueAtTime(0.0001, t + 0.14);
      g.gain.linearRampToValueAtTime(0.038, t + 0.48);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.65);

      osc.connect(g);
      g.connect(this.reverbIn);
      lfo.start(t + 0.14);
      osc.start(t + 0.14);
      lfo.stop(t + dur + 0.7);
      osc.stop(t + dur + 0.7);
    }

    scheduler() {
      if (!this.ctx || !state.soundEnabled || document.hidden) return;
      if (this.nextEventTime < this.ctx.currentTime - 0.5) {
        this.nextEventTime = this.ctx.currentTime + 0.08;
      }

      while (this.nextEventTime < this.ctx.currentTime + 0.3) {
        const ev = this.events[this.eventIndex];
        const t = this.nextEventTime;
        const durSec = ev.d * this.BEAT;

        if (ev.pad) {
          this.playChamberStrings(ev.pad, t, Math.max(2.1, durSec * 2.8));
        }
        if (ev.harp) {
          this.playHarpCascade(ev.harp, t);
        }
        if (ev.cnt) {
          this.playCounterVoice(ev.cnt, t, Math.max(1.2, durSec * 1.4));
        }
        if (ev.m && this.N[ev.m]) {
          const vel = ev.v || 0.8;
          const isSparkle = Boolean(ev.hi) || (this.loopCount % 2 === 1);
          // Delicate lyrical grace note (форшлаг) ~75ms before accented melody notes
          if (ev.gr && this.N[ev.gr]) {
            this.playFeltPianoCelesta(this.N[ev.gr], Math.max(this.ctx.currentTime, t - 0.078), 0.36, vel * 0.48, false);
          }
          this.playFeltPianoCelesta(this.N[ev.m], t, Math.max(1.35, durSec * 1.9), vel, isSparkle);
        }

        this.nextEventTime += durSec;
        this.eventIndex += 1;
        if (this.eventIndex >= this.events.length) {
          this.eventIndex = 0;
          this.loopCount += 1;
        }
      }
    }
  }

  const bgm = new GenshinYolochkaBGM();

  class HapticAndSfxEngine {
    constructor() {
      this.iosLabel = document.getElementById('iosHapticLabel');
      this.iosSwitch = document.getElementById('iosHapticSwitch');
    }

    getCtx() {
      if (!state.soundEnabled) return null;
      if (!bgm.ctx) bgm.initContext();
      if (bgm.ctx && bgm.ctx.state === 'suspended') {
        bgm.ctx.resume().catch(() => {});
      }
      return bgm.ctx;
    }

    tone(freq, startTime, duration, type = 'sine', peakGain = 0.11, endFreq = null) {
      const ctx = this.getCtx();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);
      if (endFreq) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, startTime + duration);
      }
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.025);
    }

    unlock() {
      bgm.startIfEnabled();
    }

    pulseIOS() {
      if (!this.iosLabel) return;
      try {
        this.iosLabel.click();
      } catch (_) {}
    }

    vibrate(pattern) {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try {
          navigator.vibrate(pattern);
          return;
        } catch (_) {}
      }
      this.pulseIOS();
    }

    playClick() {
      bgm.startIfEnabled();
      this.vibrate(14);
      const ctx = this.getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      this.tone(720, now, 0.065, 'triangle', 0.075, 980);
      this.tone(1440, now + 0.015, 0.055, 'sine', 0.038);
    }

    playTick(rarity = 3) {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try {
          navigator.vibrate(rarity === 5 ? 16 : rarity === 4 ? 11 : 7);
        } catch (_) {}
      }
      const ctx = this.getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const base = rarity === 5 ? 1180 : rarity === 4 ? 920 : 690;
      this.tone(base, now, 0.038, 'triangle', rarity === 5 ? 0.095 : 0.065, base * 0.65);
    }

    playLock(isFiveStar) {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try {
          navigator.vibrate(isFiveStar ? [25, 40, 45] : [20, 35, 25]);
        } catch (_) {}
      }
      const ctx = this.getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const notes = isFiveStar ? [523.25, 659.25, 783.99, 1046.5] : [440, 554.37, 659.25];
      notes.forEach((f, idx) => {
        this.tone(f, now + idx * 0.055, 0.45, 'triangle', 0.09);
      });
    }

    playWishMeteor(isFiveStar) {
      bgm.duck(true);
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try {
          navigator.vibrate(isFiveStar ? [18, 90, 24, 90, 45] : [16, 100, 30]);
        } catch (_) {}
      }
      const ctx = this.getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. Filtered cosmic wind whoosh
      try {
        const dur = 2.85;
        const sr = ctx.sampleRate;
        const buf = ctx.createBuffer(1, Math.floor(sr * dur), sr);
        const data = buf.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        const noise = ctx.createBufferSource();
        noise.buffer = buf;

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.Q.setValueAtTime(2.6, now);
        filter.frequency.setValueAtTime(260, now);
        filter.frequency.exponentialRampToValueAtTime(1650, now + 1.15);
        filter.frequency.exponentialRampToValueAtTime(3200, now + 2.25);
        filter.frequency.exponentialRampToValueAtTime(420, now + dur);

        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.0001, now);
        nGain.gain.exponentialRampToValueAtTime(0.06, now + 0.5);
        nGain.gain.exponentialRampToValueAtTime(isFiveStar ? 0.12 : 0.085, now + 1.2);
        nGain.gain.exponentialRampToValueAtTime(0.14, now + 2.3);
        nGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

        noise.connect(filter);
        filter.connect(nGain);
        nGain.connect(ctx.destination);
        noise.start(now);
        noise.stop(now + dur + 0.05);
      } catch (_) {}

      // 2. Blue sky glide
      [523.25, 659.25, 783.99, 987.77].forEach((f, i) => {
        this.tone(f, now + i * 0.18, 0.7, 'sine', 0.048);
      });

      // 3. Color-Turn Ignition (~1.16s)
      const ign = now + 1.16;
      const ignitionArp = isFiveStar
        ? [523.25, 659.25, 783.99, 987.77, 1174.66, 1318.51, 1567.98, 2093.0]
        : [440.0, 554.37, 659.25, 880.0, 1108.73, 1318.51];
      ignitionArp.forEach((f, i) => {
        this.tone(f, ign + i * 0.095, 0.9, 'sine', isFiveStar ? 0.075 : 0.06);
        this.tone(f * 2, ign + i * 0.095 + 0.02, 0.45, 'triangle', 0.024);
      });
      const pad = isFiveStar ? [261.63, 392.0, 493.88, 587.33] : [220.0, 329.63, 440.0];
      pad.forEach((f) => this.tone(f, ign + 0.05, 1.35, 'triangle', 0.055));

      // 4. Camera Dive & Supernova Impact (~2.32s)
      const impact = now + 2.32;
      this.tone(125, impact, 0.72, 'sine', 0.18, 36);
      const burstChord = isFiveStar
        ? [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5, 1318.51]
        : [293.66, 369.99, 440.0, 587.33, 880.0, 1174.66];
      burstChord.forEach((f) => {
        this.tone(f, impact, 1.45, 'triangle', 0.07);
      });
    }

    playReveal(isFiveStar) {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try {
          navigator.vibrate(isFiveStar ? [30, 50, 30, 50, 70] : [24, 45, 40]);
        } catch (_) {}
      }
      const ctx = this.getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;

      // Silhouette flash resonance
      this.tone(isFiveStar ? 783.99 : 659.25, now, 0.45, 'sine', 0.068);

      // Color-snap impact chord
      const snap = now + 0.35;
      const snapChord = isFiveStar
        ? [261.63, 392.0, 523.25, 659.25, 987.77, 1567.98]
        : [220.0, 329.63, 440.0, 554.37, 880.0];
      snapChord.forEach((f) => this.tone(f, snap, 1.15, 'triangle', 0.068));

      // Per-star ascending harp chimes
      const starCount = isFiveStar ? 5 : 4;
      const scale = isFiveStar
        ? [523.25, 659.25, 783.99, 987.77, 1318.51]
        : [440.0, 554.37, 659.25, 880.0];
      for (let i = 0; i < starCount; i++) {
        const st = now + 0.48 + i * 0.115;
        this.tone(scale[i], st, 0.72, 'sine', 0.095);
        this.tone(scale[i] * 2, st + 0.015, 0.38, 'triangle', 0.034);
      }

      // Final bell chord
      const finale = now + 0.54 + starCount * 0.115;
      const chord = isFiveStar
        ? [261.63, 392.0, 523.25, 659.25, 783.99, 1046.5, 1567.98]
        : [220.0, 329.63, 440.0, 554.37, 659.25, 1108.73];
      chord.forEach((f) => this.tone(f, finale, 1.55, 'sine', 0.06));

      // Gently restore BGM volume after the reveal fanfare finishes
      setTimeout(() => bgm.duck(false), 1850);
    }

    playResetChime() {
      bgm.duck(false);
      this.vibrate([12, 35, 12]);
      const ctx = this.getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      this.tone(1174.66, now, 0.22, 'sine', 0.045);
      this.tone(1567.98, now + 0.08, 0.28, 'sine', 0.045);
    }

    playClaimFly() {
      bgm.duck(false);
      this.vibrate(18);
      const ctx = this.getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      this.tone(587.33, now, 0.22, 'sine', 0.075, 1174.66);
      this.tone(880.0, now + 0.06, 0.26, 'triangle', 0.055, 1318.51);
    }

    playSlotLand(isFiveStar) {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try {
          navigator.vibrate(isFiveStar ? [22, 35, 36] : 22);
        } catch (_) {}
      }
      const ctx = this.getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const notes = isFiveStar ? [783.99, 1046.5, 1567.98] : [659.25, 880.0, 1318.51];
      notes.forEach((f, idx) => {
        this.tone(f, now + idx * 0.045, 0.44, 'sine', 0.09);
      });
    }

    playTreeFinale() {
      bgm.duck(true);
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try {
          navigator.vibrate([22, 60, 22, 60, 55]);
        } catch (_) {}
      }
      const ctx = this.getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const arp = [392.0, 493.88, 587.33, 783.99, 987.77, 1174.66, 1567.98];
      arp.forEach((f, i) => {
        this.tone(f, now + i * 0.085, 0.95, 'sine', 0.072);
        this.tone(f * 2, now + i * 0.085 + 0.02, 0.45, 'triangle', 0.025);
      });
      const chordTime = now + 0.56;
      [261.63, 392.0, 523.25, 659.25, 783.99, 1046.5].forEach((f) => {
        this.tone(f, chordTime, 1.8, 'triangle', 0.066);
      });
      setTimeout(() => bgm.duck(false), 2200);
    }

    playThankYouSanta() {
      bgm.duck(false);
      this.vibrate([18, 40, 28]);
      const ctx = this.getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => {
        this.tone(f, now + i * 0.055, 0.72, 'sine', 0.08);
      });
    }

    playBonusUnlock() {
      bgm.duck(true);
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try {
          navigator.vibrate([25, 50, 25, 50, 65]);
        } catch (_) {}
      }
      const ctx = this.getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      // Playful Genshin secret-bonus sparkle fanfare!
      const notes = [587.33, 739.99, 880.0, 1174.66, 1479.98, 1760.0];
      notes.forEach((f, i) => {
        this.tone(f, now + i * 0.075, 0.65, 'sine', 0.092);
        this.tone(f * 2, now + i * 0.075 + 0.015, 0.35, 'triangle', 0.03);
      });
      const chime = now + 0.48;
      [523.25, 659.25, 783.99, 1046.5, 1567.98].forEach((f) => {
        this.tone(f, chime, 1.25, 'triangle', 0.068);
      });
      setTimeout(() => bgm.duck(false), 1800);
    }
  }

  const sfx = new HapticAndSfxEngine();

  /* =========================================================
     4. DOM REFERENCES
     ========================================================= */
  const els = {
    bgCanvas: document.getElementById('bgCanvas'),
    secretResetBtn: document.getElementById('secretResetBtn'),
    fateCounter: document.getElementById('fateCounter'),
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
    treeFinaleModal: document.getElementById('treeFinaleModal'),
    finaleCanvas: document.getElementById('finaleCanvas'),
    finaleGiftsPreview: document.getElementById('finaleGiftsPreview'),
    thanksSantaBtn: document.getElementById('thanksSantaBtn'),
    detailsModal: document.getElementById('detailsModal'),
    detailsBody: document.getElementById('detailsBody'),
    closeDetailsBtn: document.getElementById('closeDetailsBtn')
  };

  /* =========================================================
     5. AMBIENT STARFIELD, AURORA, SHOOTING STARS & 3-DEPTH SNOW
     ========================================================= */
  function initAmbientCanvas() {
    const canvas = els.bgCanvas;
    const ctx = canvas.getContext('2d');
    let w = 0;
    let h = 0;
    const stars = [];
    const flakes = [];
    let shooter = null;
    let nextShooterAt = performance.now() + 2600;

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

    for (let i = 0; i < 86; i++) {
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.5 + 0.35,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.025 + 0.009,
        diamond: Math.random() < 0.14
      });
    }

    // 3 parallax depth layers (0: distant dust, 1: crisp mid flakes, 2: soft near crystals)
    for (let i = 0; i < 64; i++) {
      const layer = i < 26 ? 0 : i < 50 ? 1 : 2;
      flakes.push({
        layer,
        x: Math.random() * w,
        y: Math.random() * h,
        r: layer === 0 ? Math.random() * 1.0 + 0.5 : layer === 1 ? Math.random() * 1.6 + 1.1 : Math.random() * 2.4 + 2.0,
        vy: layer === 0 ? 0.25 + Math.random() * 0.25 : layer === 1 ? 0.5 + Math.random() * 0.45 : 0.85 + Math.random() * 0.65,
        vx: (Math.random() - 0.5) * (0.22 + layer * 0.15),
        drift: Math.random() * Math.PI * 2,
        alpha: layer === 0 ? 0.22 + Math.random() * 0.2 : layer === 1 ? 0.38 + Math.random() * 0.28 : 0.48 + Math.random() * 0.32
      });
    }

    function frame(now) {
      ctx.clearRect(0, 0, w, h);

      // Subtle undulating Northern Lights (Aurora) band across upper winter sky
      const wave = Math.sin(now * 0.00055) * 18;
      const aurora = ctx.createLinearGradient(0, 0, w, h * 0.42);
      aurora.addColorStop(0, 'rgba(72, 205, 255, 0)');
      aurora.addColorStop(0.32, 'rgba(72, 215, 255, 0.065)');
      aurora.addColorStop(0.62, 'rgba(176, 126, 255, 0.055)');
      aurora.addColorStop(0.85, 'rgba(255, 214, 118, 0.045)');
      aurora.addColorStop(1, 'rgba(72, 205, 255, 0)');
      ctx.fillStyle = aurora;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.06 + wave);
      ctx.bezierCurveTo(w * 0.35, h * 0.18 - wave, w * 0.68, h * 0.04 + wave, w, h * 0.16 - wave);
      ctx.lineTo(w, h * 0.36);
      ctx.bezierCurveTo(w * 0.65, h * 0.26 + wave, w * 0.32, h * 0.38 - wave, 0, h * 0.26);
      ctx.closePath();
      ctx.fill();

      // Twinkling stars
      for (const s of stars) {
        s.phase += s.speed;
        const a = 0.22 + 0.62 * (0.5 + 0.5 * Math.sin(s.phase));
        const sx = s.x % w;
        const sy = s.y % h;
        if (s.diamond) {
          drawFourPointStar(ctx, sx, sy, s.r * 2.5, `rgba(255, 246, 218, ${a.toFixed(2)})`);
        } else {
          ctx.fillStyle = `rgba(255, 244, 214, ${a.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Occasional distant shooting star
      if (!shooter && now > nextShooterAt) {
        shooter = {
          x: Math.random() * w * 0.75 + w * 0.15,
          y: Math.random() * h * 0.22 + 12,
          vx: -(4.2 + Math.random() * 2.4),
          vy: 2.1 + Math.random() * 1.4,
          life: 1
        };
      }
      if (shooter) {
        shooter.x += shooter.vx;
        shooter.y += shooter.vy;
        shooter.life -= 0.028;
        if (shooter.life <= 0) {
          shooter = null;
          nextShooterAt = now + 3800 + Math.random() * 4800;
        } else {
          const tailLen = 38 * shooter.life;
          const grad = ctx.createLinearGradient(
            shooter.x, shooter.y,
            shooter.x - shooter.vx * 8, shooter.y - shooter.vy * 8
          );
          grad.addColorStop(0, `rgba(255, 248, 224, ${(shooter.life * 0.85).toFixed(2)})`);
          grad.addColorStop(1, 'rgba(130, 218, 255, 0)');
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(shooter.x, shooter.y);
          ctx.lineTo(shooter.x - shooter.vx * (tailLen * 0.22), shooter.y - shooter.vy * (tailLen * 0.22));
          ctx.stroke();
        }
      }

      // 3-depth parallax snowfall
      for (const f of flakes) {
        f.drift += 0.015 + f.layer * 0.005;
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.drift) * (0.2 + f.layer * 0.16);
        if (f.y > h + 10) {
          f.y = -10;
          f.x = Math.random() * w;
        }
        if (f.x < -10) f.x = w + 10;
        if (f.x > w + 10) f.x = -10;

        ctx.fillStyle = `rgba(220, 242, 255, ${f.alpha.toFixed(2)})`;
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
  const CARD_WIDTH = 142;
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
      DECOY_MAP.cat_rice,
      DECOY_MAP.king_fri,
      PRIZES.surprise,
      DECOY_MAP.cat_tygidyk,
      DECOY_MAP.wb_unlim,
      DECOY_MAP.crab_salad,
      PRIZES.blanket,
      DECOY_MAP.porsche,
      DECOY_MAP.magnesium_b6,
      DECOY_MAP.salary,
      PRIZES.sweets,
      DECOY_MAP.rubtsovskaya_flat,
      DECOY_MAP.nerve_cells,
      DECOY_MAP.grandpa_kiss,
      DECOY_MAP.yandex_go,
      DECOY_MAP.knee_crunch,
      DECOY_MAP.iphone18,
      DECOY_MAP.worn_socks
    ]);

    const doubled = [...showcase, ...showcase];
    els.rouletteTrack.innerHTML = '';
    doubled.forEach((item) => els.rouletteTrack.appendChild(createCardElement(item)));

    const loopWidth = showcase.length * CARD_STEP;
    let offset = 0;
    let lastTime = performance.now();
    // 1.5x faster idle scroll speed (normalized per-second for both 60Hz and 120Hz ProMotion iPhones)
    const IDLE_SPEED_PX_PER_SEC = 58;

    function tickIdle(now) {
      if (isSpinning) return;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      offset = (offset + IDLE_SPEED_PX_PER_SEC * dt) % loopWidth;
      els.rouletteTrack.style.transform = `translate3d(${-offset}px, 0, 0)`;
      activeIdleAnim = requestAnimationFrame(tickIdle);
    }

    activeIdleAnim = requestAnimationFrame(tickIdle);
  }

  function buildSpinReel(winnerPrize, spinNumber) {
    const REEL_LENGTH = 62;
    const WIN_INDEX = 48;

    // Dramatic near-miss neighbors so the player genuinely thinks it will stop on Porsche 911, Left Slipper, Cat Tygidyk, iPhone 18, etc.!
    // [WIN-1 (creeping right over this!), WIN+1 (looming right after!), WIN-2, WIN+2]
    const nearMissSets = [
      [DECOY_MAP.porsche, DECOY_MAP.slipper, DECOY_MAP.cat_rice, DECOY_MAP.crab_salad],
      [DECOY_MAP.slipper, DECOY_MAP.wb_unlim, DECOY_MAP.king_fri, DECOY_MAP.knee_crunch],
      [DECOY_MAP.cat_tygidyk, DECOY_MAP.liver_pancake, DECOY_MAP.rubtsovskaya_flat, DECOY_MAP.grandpa_kiss],
      // Spin 4 (Secret Bonus!): crawls agonizingly over iPhone 18 512 GB right onto "Поцелуй с дедом"!
      [DECOY_MAP.iphone18, DECOY_MAP.bitcoin, DECOY_MAP.porsche, DECOY_MAP.cash200k]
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
          pick = PRIZES.surprise;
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
    const spinsLeft = getSpinsLeft();
    if (isSpinning || spinsLeft <= 0) return;

    sfx.unlock();
    sfx.playClick();

    isSpinning = true;
    if (activeIdleAnim) {
      cancelAnimationFrame(activeIdleAnim);
      activeIdleAnim = null;
    }

    const isBonusSpin = state.usedSpins >= TOTAL_SPINS && state.bonusUnlocked && !state.bonusUsed;
    const currentSpinIndex = isBonusSpin ? 3 : state.usedSpins;
    const order = PRIZE_ORDERS[state.orderVariant];
    const winnerId = isBonusSpin ? 'grandpa_kiss' : order[currentSpinIndex];
    const winnerPrize = PRIZES[winnerId];

    // Update UI to spinning state
    els.bannerCard.classList.add('spinning');
    els.rouletteFrame.classList.remove('lock-3', 'lock-4', 'lock-5');
    els.rouletteStatus.textContent = isBonusSpin ? 'СЕКРЕТНАЯ КРУТКА ДЕДА…' : 'ЗВЁЗДЫ РЕШАЮТ СУДЬБУ…';
    els.spinBtn.disabled = true;
    els.spinBtn.classList.remove('bonus-appear');
    els.spinBtn.classList.add('is-spinning');
    els.spinBtnLabel.textContent = 'Крутится рулетка…';
    els.spinBtnSubText.textContent = isBonusSpin ? 'Что же там такое? ✦' : 'Загадывай желание ✦';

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
    const exactCenterOffset = winIndex * CARD_STEP + CARD_WIDTH / 2 - viewportCenter;
    // Land near the left inner edge of the winning card so the pointer crawls agonizingly over WIN-1
    // (e.g. "Porsche 911" / "Один левый тапок"), then magnetically swings into dead-center like a pendulum!
    const edgeOffset = -(34 + Math.random() * 12);
    const targetOffset = exactCenterOffset + edgeOffset;

    const DURATION = 5800;
    const startTime = performance.now();
    let lastPassedIndex = -1;

    function easeSuspenseOut(t) {
      // Strong front momentum + agonizing slow crawl across the last 2 cards without ever stalling
      return 0.80 * (1 - Math.pow(1 - t, 4.9)) + 0.20 * (1 - Math.pow(1 - t, 2.25));
    }

    function animateMagneticPendulum(onSettled) {
      const PENDULUM_MS = 960;
      const pStart = performance.now();
      const winCardEl = cardEls[winIndex];
      if (winCardEl) winCardEl.classList.add('winner-locked');
      els.rouletteFrame.classList.remove('suspense-pulse', 'beam-3', 'beam-4', 'beam-5');
      els.rouletteFrame.classList.add(winnerPrize.isBonus ? 'lock-5' : `lock-${winnerPrize.rarity}`);
      els.rouletteStatus.textContent = winnerPrize.isBonus
        ? '💋 СЕКРЕТНЫЙ БОНУС ДЕДА!'
        : winnerPrize.rarity === 5
          ? '★★★★★ ЛЕГЕНДАРНЫЙ СИГНАЛ!'
          : '★★★★ ЗВЁЗДНЫЙ ОТКЛИК!';
      sfx.playLock(winnerPrize.isBonus || winnerPrize.rarity === 5);

      function pendulumFrame(now) {
        const u = Math.min(1, (now - pStart) / PENDULUM_MS);
        // Damped harmonic oscillator pulling smoothly from edgeOffset -> 0 with gentle side-to-side swing
        const dampedDelta = edgeOffset * Math.exp(-3.2 * u) * (1 - u) * Math.cos(Math.PI * 3.5 * u);
        const x = exactCenterOffset + dampedDelta;
        els.rouletteTrack.style.transform = `translate3d(${-x}px, 0, 0)`;

        if (u < 1) {
          requestAnimationFrame(pendulumFrame);
        } else {
          els.rouletteTrack.style.transform = `translate3d(${-exactCenterOffset}px, 0, 0)`;
          onSettled();
        }
      }

      requestAnimationFrame(pendulumFrame);
    }

    function animateSpin(now) {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / DURATION);
      const eased = easeSuspenseOut(progress);
      const currentX = startOffset + (targetOffset - startOffset) * eased;

      els.rouletteTrack.style.transform = `translate3d(${-currentX}px, 0, 0)`;

      // Determine card currently under center pointer + rarity-colored center beam flash
      const centerPosInTrack = currentX + viewportCenter;
      const currentCardIdx = Math.floor(centerPosInTrack / CARD_STEP);
      if (currentCardIdx !== lastPassedIndex && currentCardIdx >= 0 && currentCardIdx < reel.length) {
        lastPassedIndex = currentCardIdx;
        const passedRarity = reel[currentCardIdx].rarity;
        sfx.playTick(passedRarity);
        kickPointers();
        els.rouletteFrame.classList.remove('beam-3', 'beam-4', 'beam-5');
        els.rouletteFrame.classList.add(`beam-${passedRarity}`);
      }

      // Suspense frame glow during the final agonizing crawl
      if (progress > 0.62 && progress < 1) {
        els.rouletteFrame.classList.add('suspense-pulse');
      }

      if (progress < 1) {
        requestAnimationFrame(animateSpin);
      } else {
        // Record spin immediately so refresh mid-cutscene still preserves state
        if (isBonusSpin) {
          state.bonusUsed = true;
          pendingSlotIndex = -1;
        } else {
          state.usedSpins += 1;
          state.wonIds.push(winnerPrize.id);
          pendingSlotIndex = state.wonIds.length - 1;
        }
        saveState();
        updateStaticUI();

        // Magnetic damped pendulum pulling the landed prize dead-center under the golden line!
        animateMagneticPendulum(() => {
          setTimeout(() => {
            playWishCutscene(winnerPrize, () => {
              showRevealModal(winnerPrize, true);
            });
          }, 260);
        });
      }
    }

    requestAnimationFrame(animateSpin);
  }

  /* =========================================================
     7. ULTRA-DETAILED 60FPS GENSHIN WISH METEOR CUTSCENE
        (Uses pre-baked offscreen glow sprites for zero iPhone lag!)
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

  function createGlowSprite(size, innerRGB, midRGB, outerRGB) {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const gctx = c.getContext('2d');
    const r = size / 2;
    const grad = gctx.createRadialGradient(r, r, 0, r, r, r);
    grad.addColorStop(0, `rgba(${innerRGB}, 1)`);
    grad.addColorStop(0.26, `rgba(${midRGB}, 0.85)`);
    grad.addColorStop(0.62, `rgba(${outerRGB}, 0.28)`);
    grad.addColorStop(1, `rgba(${outerRGB}, 0)`);
    gctx.fillStyle = grad;
    gctx.fillRect(0, 0, size, size);
    return c;
  }

  function createStarSprite(size, color) {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const sctx = c.getContext('2d');
    drawFourPointStar(sctx, size / 2, size / 2, size * 0.46, color);
    return c;
  }

  function playWishCutscene(prize, onComplete) {
    const isFiveStar = (prize.revealRarity || prize.rarity) === 5;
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

    // Pre-bake GPU-friendly sprites once (enables 2x particle density at silky 60fps!)
    const BLUE_RGB = [110, 212, 255];
    const TARGET_RGB = isFiveStar ? [255, 196, 56] : [196, 108, 255];
    const TARGET_CORE_RGB = isFiveStar ? [255, 242, 178] : [242, 204, 255];

    const blueGlowSprite = createGlowSprite(128, '255,255,255', '175,235,255', '100,205,255');
    const targetGlowSprite = createGlowSprite(
      148,
      '255,255,255',
      `${TARGET_CORE_RGB[0]},${TARGET_CORE_RGB[1]},${TARGET_CORE_RGB[2]}`,
      `${TARGET_RGB[0]},${TARGET_RGB[1]},${TARGET_RGB[2]}`
    );
    const whiteStarSprite = createStarSprite(48, '#ffffff');
    const targetStarSprite = createStarSprite(48, isFiveStar ? '#ffe385' : '#e4b8ff');
    const blueStarSprite = createStarSprite(40, '#a8e8ff');

    // Deep cosmic starfield (180 stars) + connected constellation nodes
    const bgStars = Array.from({ length: 180 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h * 0.86,
      r: Math.random() * 1.9 + 0.35,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.08 + 0.03,
      isDiamond: Math.random() < 0.16
    }));

    const constellationPts = Array.from({ length: 8 }, (_, idx) => ({
      x: w * (0.14 + (idx / 7) * 0.72) + (Math.random() - 0.5) * 32,
      y: h * (0.14 + (idx % 3) * 0.08) + (Math.random() - 0.5) * 20
    }));

    // 3 distant companion blue meteors streaking across sky early on (iconic Genshin Wish detail!)
    const companions = [
      { x0: w * 0.12, y0: h * 0.04, vx: w * 0.55, vy: h * 0.28, start: 0.04, dur: 0.28 },
      { x0: w * 0.34, y0: h * 0.02, vx: w * 0.42, vy: h * 0.24, start: 0.11, dur: 0.26 },
      { x0: w * 0.04, y0: h * 0.18, vx: w * 0.48, vy: h * 0.22, start: 0.18, dur: 0.25 }
    ];

    // 2-layer parallax Celestia twilight clouds (back + front layers)
    const clouds = Array.from({ length: 24 }, (_, i) => {
      const front = i >= 12;
      return {
        front,
        x: (w / 10) * (i % 12) - w * 0.12 + (Math.random() - 0.5) * 34,
        y: h * ((front ? 0.83 : 0.74) + (i % 3) * 0.055) + (Math.random() - 0.5) * 16,
        rx: (front ? 88 : 72) + Math.random() * 68,
        ry: (front ? 38 : 28) + Math.random() * 24,
        drift: (Math.random() * 0.28 + 0.12) * (i % 2 === 0 ? 1 : -1) * (front ? 1.4 : 0.8)
      };
    });

    // Dense anime speed lines for the final camera dive
    const speedLines = Array.from({ length: 52 }, (_, i) => ({
      angle: (Math.PI * 2 * i) / 52 + (Math.random() - 0.5) * 0.08,
      inner: 32 + Math.random() * 78,
      len: 130 + Math.random() * 260,
      width: Math.random() * 2.5 + 0.7
    }));

    const trail = [];
    const stardust = [];
    const burstParticles = [];
    let finished = false;
    let rafId = null;

    const TOTAL_MS = 3250;
    const IGNITION_T = 0.36;
    const DIVE_T = 0.72;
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
      }, 210);
    }

    els.skipCutsceneBtn.onclick = () => {
      finish();
    };

    function drawCelestiaRing(cx, cy, radius, rot, alpha) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.strokeStyle = `rgba(222, 236, 255, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.setLineDash([4, 8]);
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.82, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      for (let i = 0; i < 8; i++) {
        const a = (Math.PI / 4) * i;
        const innerR = i % 2 === 0 ? radius * 0.72 : radius * 0.9;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * innerR, Math.sin(a) * innerR);
        ctx.lineTo(Math.cos(a) * radius * 1.08, Math.sin(a) * radius * 1.08);
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawFrame(now) {
      if (finished) return;
      const t = Math.min(1, (now - startTime) / TOTAL_MS);

      const turnProgress = Math.max(0, Math.min(1, (t - IGNITION_T) / 0.14));
      const rgb = lerpRGB(BLUE_RGB, TARGET_RGB, turnProgress);
      const coreRgb = lerpRGB([215, 245, 255], TARGET_CORE_RGB, turnProgress);
      const glowStr = `${rgb[0]}, ${rgb[1]}, ${rgb[2]}`;
      const coreStr = `${coreRgb[0]}, ${coreRgb[1]}, ${coreRgb[2]}`;

      // Subtle cinematic micro camera-shake on ignition flash & supernova impact
      let shakeX = 0;
      let shakeY = 0;
      if (t >= IGNITION_T && t <= IGNITION_T + 0.14) {
        const amp = (1 - (t - IGNITION_T) / 0.14) * (isFiveStar ? 5.5 : 3.2);
        shakeX = (Math.random() - 0.5) * amp * 2;
        shakeY = (Math.random() - 0.5) * amp * 2;
      } else if (t >= DIVE_T) {
        const bt = (t - DIVE_T) / (1 - DIVE_T);
        const amp = Math.sin(bt * Math.PI) * (isFiveStar ? 7.5 : 4.5);
        shakeX = (Math.random() - 0.5) * amp * 2;
        shakeY = (Math.random() - 0.5) * amp * 2;
      }

      ctx.save();
      ctx.translate(shakeX, shakeY);

      // 1. Deep night sky shifting toward violet / molten gold
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#020614');
      sky.addColorStop(0.5, turnProgress > 0.05
        ? `rgb(${Math.round(lerp(10, isFiveStar ? 42 : 34, turnProgress))}, ${Math.round(lerp(20, isFiveStar ? 26 : 16, turnProgress))}, ${Math.round(lerp(56, isFiveStar ? 32 : 82, turnProgress))})`
        : '#0a1538');
      sky.addColorStop(1, turnProgress > 0.05
        ? `rgb(${Math.round(lerp(24, isFiveStar ? 88 : 74, turnProgress))}, ${Math.round(lerp(42, isFiveStar ? 52 : 28, turnProgress))}, ${Math.round(lerp(96, isFiveStar ? 30 : 134, turnProgress))})`
        : '#182b60');
      ctx.fillStyle = sky;
      ctx.fillRect(-12, -12, w + 24, h + 24);

      // Diagonal Milky Way nebula veil across sky
      ctx.save();
      ctx.translate(w * 0.5, h * 0.36);
      ctx.rotate(-0.38);
      const milky = ctx.createLinearGradient(-w, 0, w, 0);
      milky.addColorStop(0, 'rgba(0,0,0,0)');
      milky.addColorStop(0.35, `rgba(${glowStr}, ${(0.07 + turnProgress * 0.09).toFixed(3)})`);
      milky.addColorStop(0.55, 'rgba(180, 224, 255, 0.09)');
      milky.addColorStop(0.75, `rgba(${glowStr}, ${(0.06 + turnProgress * 0.08).toFixed(3)})`);
      milky.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = milky;
      ctx.fillRect(-w, -h * 0.14, w * 2, h * 0.28);
      ctx.restore();

      // Twin counter-rotating Celestia astrolabe rings + delicate upper constellation lines
      drawCelestiaRing(w * 0.5, h * 0.35, Math.min(w, h) * 0.36, t * 0.65, 0.1 + turnProgress * 0.08);
      drawCelestiaRing(w * 0.5, h * 0.35, Math.min(w, h) * 0.23, -t * 0.95, 0.08 + turnProgress * 0.07);

      ctx.strokeStyle = `rgba(215, 236, 255, ${(0.12 + turnProgress * 0.1).toFixed(2)})`;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      constellationPts.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();

      // 2. Twinkling stars (using fast star sprite for diamonds)
      for (const s of bgStars) {
        s.phase += s.speed;
        const a = 0.25 + 0.68 * (0.5 + 0.5 * Math.sin(s.phase));
        if (s.isDiamond) {
          ctx.globalAlpha = a * 0.85;
          const sz = s.r * 5.2;
          ctx.drawImage(whiteStarSprite, s.x - sz / 2, s.y - sz / 2, sz, sz);
        } else {
          ctx.globalAlpha = 1;
          ctx.fillStyle = `rgba(255, 250, 236, ${a.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

      // 3. Distant companion blue shooting stars in Phase 1
      for (const cm of companions) {
        if (t >= cm.start && t <= cm.start + cm.dur) {
          const ct = (t - cm.start) / cm.dur;
          const cx = cm.x0 + cm.vx * ct;
          const cy = cm.y0 + cm.vy * ct;
          const ca = Math.sin(ct * Math.PI);
          ctx.strokeStyle = `rgba(145, 224, 255, ${(ca * 0.55).toFixed(2)})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx - cm.vx * 0.14, cy - cm.vy * 0.14);
          ctx.stroke();
          ctx.globalAlpha = ca * 0.7;
          ctx.drawImage(blueStarSprite, cx - 8, cy - 8, 16, 16);
          ctx.globalAlpha = 1;
        }
      }

      // 4. Back layer twilight clouds (parting subtly during final dive)
      const partOffset = t > DIVE_T ? ((t - DIVE_T) / (1 - DIVE_T)) * 55 : 0;
      for (const c of clouds) {
        if (c.front) continue;
        c.x += c.drift;
        const dir = c.x < w * 0.5 ? -1 : 1;
        const cx = c.x + dir * partOffset;
        ctx.fillStyle = `rgba(${glowStr}, ${(0.14 + turnProgress * 0.18).toFixed(2)})`;
        ctx.beginPath();
        ctx.ellipse(cx, c.y, c.rx, c.ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Main Genshin meteor cubic Bezier sweep
      const p0 = { x: w * 0.06, y: h * 0.11 };
      const p1 = { x: w * 0.9, y: h * 0.05 };
      const p2 = { x: w * 0.16, y: h * 0.34 };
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

        const prev = trail.length > 0 ? trail[trail.length - 1] : { x: mx - 1, y: my };
        const angle = Math.atan2(my - prev.y, mx - prev.x);
        const nx = -Math.sin(angle);
        const ny = Math.cos(angle);

        trail.push({ x: mx, y: my, nx, ny, turn: turnProgress });
        if (trail.length > 56) trail.shift();

        // Rich stardust embers & crystal stars (fast sprite stamping)
        const spawnCount = turnProgress > 0.18 ? (isFiveStar ? 7 : 5) : 3;
        for (let k = 0; k < spawnCount; k++) {
          stardust.push({
            x: mx + (Math.random() - 0.5) * 22,
            y: my + (Math.random() - 0.5) * 22,
            vx: (Math.random() - 0.5) * 2.2 - Math.cos(angle) * 1.1,
            vy: (Math.random() - 0.5) * 2.2 - Math.sin(angle) * 1.1,
            life: 1,
            size: Math.random() * 14 + 6,
            isStar: Math.random() < 0.52,
            turned: turnProgress > 0.22
          });
        }

        // Luminous volumetric comet tail (outer glow + bright core)
        ctx.lineCap = 'round';
        for (let i = 1; i < trail.length; i++) {
          const pt = trail[i];
          const prevPt = trail[i - 1];
          const ratio = i / trail.length;
          const segRgb = lerpRGB(BLUE_RGB, TARGET_RGB, pt.turn);
          const segStr = `${segRgb[0]}, ${segRgb[1]}, ${segRgb[2]}`;

          ctx.strokeStyle = `rgba(${segStr}, ${(ratio * 0.42).toFixed(2)})`;
          ctx.lineWidth = ratio * (24 + pt.turn * (isFiveStar ? 20 : 12));
          ctx.beginPath();
          ctx.moveTo(prevPt.x, prevPt.y);
          ctx.lineTo(pt.x, pt.y);
          ctx.stroke();

          ctx.strokeStyle = `rgba(${segStr}, ${(ratio * 0.8).toFixed(2)})`;
          ctx.lineWidth = ratio * (11 + pt.turn * (isFiveStar ? 10 : 6));
          ctx.beginPath();
          ctx.moveTo(prevPt.x, prevPt.y);
          ctx.lineTo(pt.x, pt.y);
          ctx.stroke();

          ctx.strokeStyle = `rgba(255, 255, 255, ${(ratio * 0.92).toFixed(2)})`;
          ctx.lineWidth = ratio * 4.5;
          ctx.beginPath();
          ctx.moveTo(prevPt.x, prevPt.y);
          ctx.lineTo(pt.x, pt.y);
          ctx.stroke();
        }

        // Triple intertwining Genshin energy helix ribbons after ignition!
        if (turnProgress > 0.05 && trail.length > 6) {
          const ribbonSpecs = isFiveStar
            ? [{ sign: 1, freq: 0.52, amp: 27, w: 2.8 }, { sign: -1, freq: 0.52, amp: 27, w: 2.8 }, { sign: 1, freq: 0.85, amp: 14, w: 1.7 }]
            : [{ sign: 1, freq: 0.55, amp: 21, w: 2.1 }, { sign: -1, freq: 0.55, amp: 21, w: 2.1 }];
          for (const rb of ribbonSpecs) {
            ctx.beginPath();
            for (let i = 0; i < trail.length; i++) {
              const pt = trail[i];
              const ratio = i / trail.length;
              const wave = Math.sin(i * rb.freq - t * 32) * rb.amp * ratio * pt.turn * rb.sign;
              const rx = pt.x + pt.nx * wave;
              const ry = pt.y + pt.ny * wave;
              if (i === 0) ctx.moveTo(rx, ry);
              else ctx.lineTo(rx, ry);
            }
            ctx.strokeStyle = `rgba(${coreStr}, ${(0.82 * turnProgress).toFixed(2)})`;
            ctx.lineWidth = rb.w;
            ctx.stroke();
          }
        }

        // Fast sprite-stamped stardust particles
        for (let i = stardust.length - 1; i >= 0; i--) {
          const p = stardust[i];
          p.x += p.vx;
          p.y += p.vy;
          p.life -= 0.025;
          if (p.life <= 0) {
            stardust.splice(i, 1);
            continue;
          }
          ctx.globalAlpha = p.life;
          const sz = p.size * p.life;
          if (p.isStar) {
            const sp = p.turned ? targetStarSprite : blueStarSprite;
            ctx.drawImage(sp, p.x - sz / 2, p.y - sz / 2, sz, sz);
          } else {
            ctx.fillStyle = p.turned ? `rgb(${coreStr})` : '#b8eeff';
            ctx.beginPath();
            ctx.arc(p.x, p.y, sz * 0.24, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.globalAlpha = 1;

        // Dramatic Ignition Shockwave + Lightning Starlight Arcs + Anamorphic Lens Flare!
        if (t >= IGNITION_T && t <= IGNITION_T + 0.26) {
          const it = (t - IGNITION_T) / 0.26;
          const ignR = 16 + it * (isFiveStar ? 195 : 140);
          ctx.strokeStyle = `rgba(${coreStr}, ${(1 - it).toFixed(2)})`;
          ctx.lineWidth = (1 - it) * (isFiveStar ? 8 : 5);
          ctx.beginPath();
          ctx.arc(mx, my, ignR, 0, Math.PI * 2);
          ctx.stroke();

          // Second inner ring
          ctx.strokeStyle = `rgba(255, 255, 255, ${((1 - it) * 0.8).toFixed(2)})`;
          ctx.lineWidth = (1 - it) * 3;
          ctx.beginPath();
          ctx.arc(mx, my, ignR * 0.68, 0, Math.PI * 2);
          ctx.stroke();

          // Jagged starlight ignition arcs radiating out
          const arcCount = isFiveStar ? 6 : 4;
          ctx.strokeStyle = `rgba(255, 255, 255, ${((1 - it) * 0.9).toFixed(2)})`;
          ctx.lineWidth = 1.8;
          for (let a = 0; a < arcCount; a++) {
            const ang = (Math.PI * 2 * a) / arcCount + it * 1.4;
            const len = ignR * 0.92;
            const midX = mx + Math.cos(ang + 0.14) * len * 0.52;
            const midY = my + Math.sin(ang + 0.14) * len * 0.52;
            ctx.beginPath();
            ctx.moveTo(mx, my);
            ctx.lineTo(midX, midY);
            ctx.lineTo(mx + Math.cos(ang) * len, my + Math.sin(ang) * len);
            ctx.stroke();
          }

          // Wide anamorphic lens flare
          const flareW = (1 - it) * w * (isFiveStar ? 1.15 : 0.78);
          const flareGrad = ctx.createLinearGradient(mx - flareW / 2, my, mx + flareW / 2, my);
          flareGrad.addColorStop(0, 'rgba(255,255,255,0)');
          flareGrad.addColorStop(0.5, `rgba(${coreStr}, ${(1 - it) * 0.98})`);
          flareGrad.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = flareGrad;
          ctx.fillRect(mx - flareW / 2, my - 3.5, flareW, 7);
        }

        // Comet head pre-baked volumetric halo + dual rotating star core
        const headScale = 1 + turnProgress * (isFiveStar ? 0.85 : 0.48);
        const haloSize = 160 * headScale;
        ctx.globalAlpha = 1 - turnProgress * 0.85;
        ctx.drawImage(blueGlowSprite, mx - haloSize / 2, my - haloSize / 2, haloSize, haloSize);
        if (turnProgress > 0.02) {
          ctx.globalAlpha = turnProgress;
          ctx.drawImage(targetGlowSprite, mx - haloSize * 0.58, my - haloSize * 0.58, haloSize * 1.16, haloSize * 1.16);
        }
        ctx.globalAlpha = 1;

        const coreSz = 62 * headScale;
        ctx.drawImage(whiteStarSprite, mx - coreSz / 2, my - coreSz / 2, coreSz, coreSz);
        if (isFiveStar && turnProgress > 0.15) {
          ctx.save();
          ctx.translate(mx, my);
          ctx.rotate(Math.PI / 4 + t * 3.2);
          ctx.globalAlpha = turnProgress * 0.95;
          const goldSz = 48 * headScale;
          ctx.drawImage(targetStarSprite, -goldSz / 2, -goldSz / 2, goldSz, goldSz);
          ctx.restore();
        }
      } else {
        // Phase 3: Steep Camera Dive & Supernova Impact!
        const bt = (t - DIVE_T) / (1 - DIVE_T);
        const cx = p3.x;
        const cy = p3.y;

        if (burstParticles.length === 0) {
          const count = isFiveStar ? 120 : 80;
          for (let i = 0; i < count; i++) {
            const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.22;
            const speed = (Math.random() * 9.5 + 3.0) * (isFiveStar ? 1.42 : 1.08);
            burstParticles.push({
              x: cx,
              y: cy,
              vx: Math.cos(a) * speed,
              vy: Math.sin(a) * speed,
              size: Math.random() * 18 + 8,
              isStar: Math.random() < 0.55
            });
          }
        }

        // Dense radial anime speed lines
        for (const sl of speedLines) {
          const r1 = sl.inner + bt * 105;
          const r2 = r1 + sl.len * (0.45 + bt * 0.95);
          ctx.strokeStyle = `rgba(${coreStr}, ${((1 - bt * 0.45) * 0.7).toFixed(2)})`;
          ctx.lineWidth = sl.width;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(sl.angle) * r1, cy + Math.sin(sl.angle) * r1);
          ctx.lineTo(cx + Math.cos(sl.angle) * r2, cy + Math.sin(sl.angle) * r2);
          ctx.stroke();
        }

        // Quadruple expanding shockwave rings (extra prism ring for 5★!)
        const ringDelays = isFiveStar ? [0, 0.11, 0.22, 0.34] : [0, 0.14, 0.28];
        for (const d of ringDelays) {
          const rt = Math.max(0, Math.min(1, (bt - d) / (1 - d)));
          if (rt > 0) {
            const rr = rt * Math.max(w, h) * 0.92;
            ctx.strokeStyle = `rgba(${glowStr}, ${((1 - rt) * 0.94).toFixed(2)})`;
            ctx.lineWidth = (1 - rt) * (isFiveStar ? 17 : 11);
            ctx.beginPath();
            ctx.arc(cx, cy, rr, 0, Math.PI * 2);
            ctx.stroke();
          }
        }

        // Supernova bloom using pre-baked sprite scaled massively (ultra fast!)
        const bloomSz = 180 + Math.pow(bt, 1.32) * Math.max(w, h) * 2.4;
        ctx.drawImage(targetGlowSprite, cx - bloomSz / 2, cy - bloomSz / 2, bloomSz, bloomSz);

        // Starlight burst particles
        for (const p of burstParticles) {
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.985;
          p.vy *= 0.985;
          const alpha = Math.max(0, 1 - bt * 0.62);
          ctx.globalAlpha = alpha;
          if (p.isStar) {
            const sz = p.size * (1 - bt * 0.2);
            ctx.drawImage(whiteStarSprite, p.x - sz / 2, p.y - sz / 2, sz, sz);
          } else {
            ctx.fillStyle = `rgb(${coreStr})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * 0.22, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.globalAlpha = 1;

        // Giant spinning celestial cross-star
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(bt * 0.85);
        const bigSz = 130 + bt * 390;
        ctx.drawImage(whiteStarSprite, -bigSz / 2, -bigSz / 2, bigSz, bigSz);
        ctx.rotate(Math.PI / 4);
        const midSz = 84 + bt * 260;
        ctx.drawImage(targetStarSprite, -midSz / 2, -midSz / 2, midSz, midSz);
        ctx.restore();
      }

      // 5. Front parallax cloud silhouettes (framing depth!)
      for (const c of clouds) {
        if (!c.front) continue;
        c.x += c.drift;
        const dir = c.x < w * 0.5 ? -1 : 1;
        const cx = c.x + dir * partOffset * 1.45;
        ctx.fillStyle = `rgba(18, 26, 58, 0.58)`;
        ctx.beginPath();
        ctx.ellipse(cx, c.y, c.rx, c.ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(${glowStr}, ${(0.12 + turnProgress * 0.22).toFixed(2)})`;
        ctx.beginPath();
        ctx.ellipse(cx, c.y - c.ry * 0.25, c.rx * 0.78, c.ry * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();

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
     8. REVEAL MODAL + CONSTELLATION WEB & SNAP BURST PARTICLES
     ========================================================= */
  let revealAnimId = null;

  function startRevealParticles(isFiveStar, withSnapBurst = true) {
    const canvas = els.revealParticles;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const starSpriteA = createStarSprite(36, isFiveStar ? '#ffe484' : '#e4beff');
    const starSpriteB = createStarSprite(32, '#ffffff');
    const lineRGB = isFiveStar ? '255, 224, 132' : '216, 172, 255';

    const sparks = Array.from({ length: isFiveStar ? 66 : 48 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 3.0 + 1.1,
      vy: -(Math.random() * 0.85 + 0.3),
      vx: (Math.random() - 0.5) * 0.5,
      phase: Math.random() * Math.PI * 2,
      isDiamond: Math.random() < 0.42,
      alt: Math.random() < 0.5
    }));

    // Explosive radial starburst triggered right when silhouette snaps into color (~360ms)!
    const snapBurst = [];
    let burstFired = !withSnapBurst;
    const startTs = performance.now();

    function loop(now) {
      ctx.clearRect(0, 0, w, h);

      if (!burstFired && now - startTs >= 350) {
        burstFired = true;
        const bx = w * 0.5;
        const by = h * 0.38;
        const cnt = isFiveStar ? 38 : 26;
        for (let i = 0; i < cnt; i++) {
          const ang = (Math.PI * 2 * i) / cnt + (Math.random() - 0.5) * 0.25;
          const spd = (Math.random() * 5.8 + 2.4) * (isFiveStar ? 1.25 : 1.0);
          snapBurst.push({
            x: bx,
            y: by,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            life: 1,
            size: Math.random() * 16 + 8
          });
        }
      }

      // Delicate constellation links between nearby floating motes
      ctx.lineWidth = 0.7;
      for (let i = 0; i < sparks.length; i++) {
        const a = sparks[i];
        a.phase += 0.042;
        a.y += a.vy;
        a.x += a.vx + Math.sin(a.phase) * 0.32;
        if (a.y < -14) {
          a.y = h + 14;
          a.x = Math.random() * w;
        }
        // Check a few neighbors only (O(N) fast!)
        for (let j = i + 1; j < Math.min(sparks.length, i + 7); j++) {
          const b = sparks[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 8400) {
            const la = (1 - d2 / 8400) * 0.22;
            ctx.strokeStyle = `rgba(${lineRGB}, ${la.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Draw drifting star motes
      for (const s of sparks) {
        const alpha = 0.35 + 0.6 * (0.5 + 0.5 * Math.sin(s.phase));
        ctx.globalAlpha = alpha;
        if (s.isDiamond) {
          const sz = s.r * 5.2;
          ctx.drawImage(s.alt ? starSpriteA : starSpriteB, s.x - sz / 2, s.y - sz / 2, sz, sz);
        } else {
          ctx.fillStyle = s.alt ? `rgb(${lineRGB})` : '#ffffff';
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw silhouette-snap radial starburst
      for (let i = snapBurst.length - 1; i >= 0; i--) {
        const p = snapBurst[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.96;
        p.vy *= 0.96;
        p.life -= 0.022;
        if (p.life <= 0) {
          snapBurst.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = p.life;
        const sz = p.size * (0.5 + p.life * 0.6);
        ctx.drawImage(i % 2 === 0 ? starSpriteA : starSpriteB, p.x - sz / 2, p.y - sz / 2, sz, sz);
      }

      ctx.globalAlpha = 1;
      revealAnimId = requestAnimationFrame(loop);
    }

    if (revealAnimId) cancelAnimationFrame(revealAnimId);
    revealAnimId = requestAnimationFrame(loop);
  }

  function showRevealModal(prize, playSound = true) {
    activeRevealPrize = prize;
    const displayRarity = prize.revealRarity || prize.rarity;
    const isFiveStar = displayRarity === 5;
    const isFreshDrop = isSpinning;

    els.revealModal.classList.remove('hidden', 'reveal-closing', 'theme-4', 'theme-5', 'play-entrance', 'instant-view');
    void els.revealModal.offsetWidth;
    els.revealModal.classList.add(
      isFiveStar ? 'theme-5' : 'theme-4',
      isFreshDrop ? 'play-entrance' : 'instant-view'
    );

    els.revealNewBadge.classList.toggle('hidden', !isFreshDrop);
    els.revealRarityPill.textContent = prize.isBonus
      ? '✦ СЕКРЕТНЫЙ БОНУС ДЕДА ✦'
      : isFiveStar
        ? '✦ ЛЕГЕНДАРНЫЙ ДАР • 5★ ✦'
        : '✦ ЭПИЧЕСКИЙ ДАР • 4★ ✦';

    els.revealImg.src = prize.image;
    els.revealImg.alt = prize.name;
    els.revealTitle.textContent = prize.name;
    els.revealQuote.textContent = prize.quote;

    els.revealStars.innerHTML = '';
    const baseDelay = isFreshDrop ? 0.48 : 0.05;
    for (let i = 0; i < displayRarity; i++) {
      const span = document.createElement('span');
      span.className = 'reveal-star';
      span.textContent = '★';
      span.style.animationDelay = `${baseDelay + i * 0.115}s`;
      els.revealStars.appendChild(span);
    }

    els.claimBtn.querySelector('span').textContent = prize.isBonus
      ? 'Ладно, забираю! 💋'
      : isFreshDrop
        ? 'Забрать подарок'
        : 'Закрыть';

    startRevealParticles(isFiveStar, isFreshDrop);
    if (playSound) {
      sfx.playReveal(isFiveStar);
    }
  }

  function animateGiftFlightToSlot(prize, slotIdx, onLanded) {
    const startRect = els.revealImg.getBoundingClientRect();
    const targetSlot = els.giftsTray.querySelector(`.gift-slot[data-slot="${slotIdx}"]`);
    if (!targetSlot || startRect.width === 0) {
      onLanded(null);
      return;
    }

    const slotRect = targetSlot.getBoundingClientRect();
    const endSize = Math.min(44, slotRect.height - 14);
    const endX = slotRect.left + 8 + endSize / 2;
    const endY = slotRect.top + slotRect.height / 2;
    const startX = startRect.left + startRect.width / 2;
    const startY = startRect.top + startRect.height / 2;

    // Graceful parabolic arc curving slightly opposite to destination before swooping down
    const ctrlX = (startX + endX) / 2 + (endX < startX ? -48 : 48);
    const ctrlY = Math.min(startY, endY) - 42;

    // Create flying glowing gift element
    const flyer = document.createElement('div');
    flyer.className = `flying-gift rarity-${prize.rarity}`;
    flyer.style.left = `${startRect.left}px`;
    flyer.style.top = `${startRect.top}px`;
    flyer.style.width = `${startRect.width}px`;
    flyer.style.height = `${startRect.height}px`;
    flyer.innerHTML = `<img src="${prize.image}" alt="" />`;
    document.body.appendChild(flyer);

    // Sparkle trail canvas overlay
    const trailCanvas = document.createElement('canvas');
    trailCanvas.className = 'fly-trail-canvas';
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    trailCanvas.width = vw * dpr;
    trailCanvas.height = vh * dpr;
    const tctx = trailCanvas.getContext('2d');
    tctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    document.body.appendChild(trailCanvas);

    const isFiveStar = prize.rarity === 5;
    const starSp = createStarSprite(34, isFiveStar ? '#ffe385' : '#e4b8ff');
    const sparks = [];

    sfx.playClaimFly();

    // Fade out reveal modal smoothly while the gift detaches & flies down
    els.revealModal.classList.add('reveal-closing');
    if (revealAnimId) {
      cancelAnimationFrame(revealAnimId);
      revealAnimId = null;
    }

    const FLY_MS = 680;
    const startTime = performance.now();

    function step(now) {
      const t = Math.min(1, (now - startTime) / FLY_MS);
      // Smooth cubic ease-in-out
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const inv = 1 - e;

      const cx = inv * inv * startX + 2 * inv * e * ctrlX + e * e * endX;
      const cy = inv * inv * startY + 2 * inv * e * ctrlY + e * e * endY;
      const curW = lerp(startRect.width, endSize, e);
      const curH = lerp(startRect.height, endSize, e);
      const rot = Math.sin(e * Math.PI) * (endX < startX ? -14 : 14);
      const br = lerp(24, 9, e);

      flyer.style.left = `${cx - curW / 2}px`;
      flyer.style.top = `${cy - curH / 2}px`;
      flyer.style.width = `${curW}px`;
      flyer.style.height = `${curH}px`;
      flyer.style.borderRadius = `${br}px`;
      flyer.style.transform = `rotate(${rot.toFixed(1)}deg)`;

      // Spawn sparkles along the flight arc
      if (t < 0.94) {
        for (let k = 0; k < 2; k++) {
          sparks.push({
            x: cx + (Math.random() - 0.5) * curW * 0.45,
            y: cy + (Math.random() - 0.5) * curH * 0.45,
            vx: (Math.random() - 0.5) * 1.4,
            vy: (Math.random() - 0.5) * 1.4 - 0.4,
            life: 1,
            size: Math.random() * 14 + 8
          });
        }
      }

      tctx.clearRect(0, 0, vw, vh);
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.life -= 0.045;
        if (sp.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        tctx.globalAlpha = sp.life;
        const sz = sp.size * sp.life;
        tctx.drawImage(starSp, sp.x - sz / 2, sp.y - sz / 2, sz, sz);
      }
      tctx.globalAlpha = 1;

      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        flyer.remove();
        sfx.playSlotLand(isFiveStar);
        onLanded(targetSlot);

        // Let remaining trail sparkles fade out cleanly
        function fadeSparks() {
          tctx.clearRect(0, 0, vw, vh);
          for (let i = sparks.length - 1; i >= 0; i--) {
            const sp = sparks[i];
            sp.x += sp.vx;
            sp.y += sp.vy;
            sp.life -= 0.06;
            if (sp.life <= 0) {
              sparks.splice(i, 1);
              continue;
            }
            tctx.globalAlpha = sp.life;
            const sz = sp.size * sp.life;
            tctx.drawImage(starSp, sp.x - sz / 2, sp.y - sz / 2, sz, sz);
          }
          if (sparks.length > 0) {
            requestAnimationFrame(fadeSparks);
          } else {
            trailCanvas.remove();
          }
        }
        requestAnimationFrame(fadeSparks);
      }
    }

    requestAnimationFrame(step);
  }

  function closeRevealModal() {
    if (isClaiming) return;

    if (isSpinning && pendingSlotIndex >= 0 && activeRevealPrize) {
      isClaiming = true;
      const prizeToFly = activeRevealPrize;
      const slotIdx = pendingSlotIndex;

      animateGiftFlightToSlot(prizeToFly, slotIdx, (landedSlotEl) => {
        els.revealModal.classList.add('hidden');
        els.revealModal.classList.remove('reveal-closing');

        pendingSlotIndex = -1;
        isSpinning = false;
        isClaiming = false;
        els.bannerCard.classList.remove('spinning');
        els.rouletteFrame.classList.remove('lock-4', 'lock-5', 'suspense-pulse');
        els.spinBtn.classList.remove('is-spinning');
        updateStaticUI();
        renderIdleReel();

        if (landedSlotEl) {
          landedSlotEl.classList.remove('slot-just-landed');
          void landedSlotEl.offsetWidth;
          landedSlotEl.classList.add('slot-just-landed');
          setTimeout(() => landedSlotEl.classList.remove('slot-just-landed'), 720);
        }

        // After all 3 gifts are opened & collected, show the Genshin under-the-tree finale in 5 seconds!
        if (state.usedSpins >= TOTAL_SPINS && !state.finaleShown) {
          scheduleTreeFinale(5000);
        }
      });
      return;
    }

    sfx.playClick();
    els.revealModal.classList.add('hidden');
    els.revealModal.classList.remove('reveal-closing');
    if (revealAnimId) {
      cancelAnimationFrame(revealAnimId);
      revealAnimId = null;
    }

    // Finish bonus spin cleanly (no slot overwrite — keeps the 3 real gifts intact!)
    if (isSpinning) {
      isSpinning = false;
      els.bannerCard.classList.remove('spinning');
      els.rouletteFrame.classList.remove('lock-3', 'lock-4', 'lock-5', 'suspense-pulse');
      els.spinBtn.classList.remove('is-spinning');
      updateStaticUI();
      renderIdleReel();
    }

    if (finaleDeferredUntilClose && state.usedSpins >= TOTAL_SPINS && !state.finaleShown) {
      finaleDeferredUntilClose = false;
      scheduleTreeFinale(650);
    }
  }

  /* =========================================================
     8B. GENSHIN UNDER-THE-TREE FINALE (10s AFTER ALL 3 PRIZES)
     ========================================================= */
  function cancelTreeFinale() {
    if (finaleTimerId) {
      clearTimeout(finaleTimerId);
      finaleTimerId = null;
    }
    if (bonusTimerId) {
      clearTimeout(bonusTimerId);
      bonusTimerId = null;
    }
    finaleDeferredUntilClose = false;
    els.treeFinaleModal.classList.add('hidden');
    els.treeFinaleModal.classList.remove('finale-closing');
    if (finaleAnimId) {
      cancelAnimationFrame(finaleAnimId);
      finaleAnimId = null;
    }
  }

  function unlockBonusSpin() {
    if (state.bonusUnlocked || state.bonusUsed) return;
    state.bonusUnlocked = true;
    saveState();

    sfx.playBonusUnlock();
    updateStaticUI();

    // Pop the counter & wake up the Wish button with golden flash
    els.fateCounter.classList.remove('bonus-pop');
    void els.fateCounter.offsetWidth;
    els.fateCounter.classList.add('bonus-pop');
    setTimeout(() => els.fateCounter.classList.remove('bonus-pop'), 900);

    els.spinBtn.classList.remove('bonus-appear');
    void els.spinBtn.offsetWidth;
    els.spinBtn.classList.add('bonus-appear');

    // Brief floating Genshin toast notification
    const toast = document.createElement('div');
    toast.className = 'bonus-toast';
    toast.textContent = '✦ ДЕД МОРОЗ ПОДАРИЛ +1 СЕКРЕТНУЮ КРУТКУ! ✦';
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3500);
  }

  function scheduleTreeFinale(delayMs = 5000) {
    if (finaleTimerId) clearTimeout(finaleTimerId);
    finaleTimerId = setTimeout(() => {
      finaleTimerId = null;
      if (state.usedSpins < TOTAL_SPINS || state.finaleShown) return;
      // If user is currently inspecting a gift card or details sheet, wait until closed
      if (!els.revealModal.classList.contains('hidden')) {
        finaleDeferredUntilClose = true;
        return;
      }
      showTreeFinale();
    }, delayMs);
  }

  function startFinaleParticles() {
    const canvas = els.finaleCanvas;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const goldStar = createStarSprite(34, '#ffe48a');
    const cryoStar = createStarSprite(28, '#a6e4ff');

    const motes = Array.from({ length: 58 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vy: -(Math.random() * 0.65 + 0.25),
      vx: (Math.random() - 0.5) * 0.4,
      size: Math.random() * 14 + 6,
      phase: Math.random() * Math.PI * 2,
      isGold: Math.random() < 0.72
    }));

    const bursts = [];
    // Initial celebratory burst from plaque center
    for (let i = 0; i < 42; i++) {
      const a = (Math.PI * 2 * i) / 42 + (Math.random() - 0.5) * 0.2;
      const spd = Math.random() * 6.5 + 2.5;
      bursts.push({
        x: w * 0.5,
        y: h * 0.5,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 1,
        size: Math.random() * 18 + 8,
        isGold: i % 3 !== 0
      });
    }

    startFinaleParticles.spawnThanksBurst = () => {
      for (let i = 0; i < 48; i++) {
        const a = (Math.PI * 2 * i) / 48 + (Math.random() - 0.5) * 0.25;
        const spd = Math.random() * 7.5 + 2.8;
        bursts.push({
          x: w * 0.5,
          y: h * 0.65,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 1.5,
          life: 1,
          size: Math.random() * 18 + 9,
          isGold: i % 4 !== 0
        });
      }
    };

    function loop() {
      ctx.clearRect(0, 0, w, h);
      for (const m of motes) {
        m.phase += 0.04;
        m.y += m.vy;
        m.x += m.vx + Math.sin(m.phase) * 0.35;
        if (m.y < -18) {
          m.y = h + 18;
          m.x = Math.random() * w;
        }
        ctx.globalAlpha = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(m.phase));
        ctx.drawImage(m.isGold ? goldStar : cryoStar, m.x - m.size / 2, m.y - m.size / 2, m.size, m.size);
      }

      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.x += b.vx;
        b.y += b.vy;
        b.vx *= 0.96;
        b.vy *= 0.96;
        b.life -= 0.022;
        if (b.life <= 0) {
          bursts.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = b.life;
        const sz = b.size * (0.5 + b.life * 0.5);
        ctx.drawImage(b.isGold ? goldStar : cryoStar, b.x - sz / 2, b.y - sz / 2, sz, sz);
      }

      ctx.globalAlpha = 1;
      finaleAnimId = requestAnimationFrame(loop);
    }

    if (finaleAnimId) cancelAnimationFrame(finaleAnimId);
    finaleAnimId = requestAnimationFrame(loop);
  }

  function showTreeFinale() {
    state.finaleShown = true;
    saveState();

    // Populate the 3 won gift thumbnails on the finale plaque
    els.finaleGiftsPreview.innerHTML = state.wonIds
      .map((id) => PRIZES[id])
      .filter(Boolean)
      .map(
        (p) => `<div class="finale-gift-mini rarity-${p.rarity}"><img src="${p.image}" alt="${p.name}" /></div>`
      )
      .join('');

    els.treeFinaleModal.classList.remove('hidden', 'finale-closing');
    startFinaleParticles();
    sfx.playTreeFinale();
  }

  function closeTreeFinale() {
    sfx.playThankYouSanta();
    if (typeof startFinaleParticles.spawnThanksBurst === 'function') {
      startFinaleParticles.spawnThanksBurst();
    }
    els.treeFinaleModal.classList.add('finale-closing');
    setTimeout(() => {
      els.treeFinaleModal.classList.add('hidden');
      els.treeFinaleModal.classList.remove('finale-closing');
      if (finaleAnimId) {
        cancelAnimationFrame(finaleAnimId);
        finaleAnimId = null;
      }
    }, 440);

    // 5 seconds after clicking "Спасибо, Дед!", trigger the secret +1 bonus spin ("Поцелуй с дедом")!
    if (!state.bonusUnlocked && !state.bonusUsed) {
      if (bonusTimerId) clearTimeout(bonusTimerId);
      bonusTimerId = setTimeout(() => {
        bonusTimerId = null;
        unlockBonusSpin();
      }, 5000);
    }
  }

  /* =========================================================
     9. DETAILS MODAL (FULL PRIZE POOL)
     ========================================================= */
  function buildDetailsModal() {
    const groups = [
      { rarity: 5, label: '★★★★★ Легендарные призы (5★)', cls: 'r5' },
      { rarity: 4, label: '★★★★ Эпические призы (4★)', cls: 'r4' },
      { rarity: 3, label: '★★★ Редкие (3★)', cls: 'r3' }
    ];

    els.detailsBody.innerHTML = groups
      .map((g) => {
        const items = ALL_ITEMS.filter((item) => item.rarity === g.rarity);
        const chips = items
          .map(
            (it) => `<span class="pool-chip ${g.cls}"><img class="pool-chip-thumb" src="${it.image}" alt="" loading="lazy" /><span>${it.name}</span></span>`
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
    const spinsLeft = getSpinsLeft();
    const isBonusReady = state.usedSpins >= TOTAL_SPINS && state.bonusUnlocked && !state.bonusUsed;
    els.spinsCountText.textContent = String(spinsLeft);

    if (isBonusReady) {
      els.santaSpeech.textContent = '«Погоди-ка! За твоё «Спасибо, Дед!» нашлась ещё одна секретная крутка… Крути скорее!»';
    } else if (state.bonusUsed) {
      els.santaSpeech.textContent = '«Вот теперь точно всё! Подарки под ёлочкой, а поцелуй — с тебя! С Новым Годом! 💋🎄»';
    } else {
      els.santaSpeech.textContent = SANTA_SPEECHES[Math.max(0, TOTAL_SPINS - state.usedSpins)];
    }

    // Update Won Gifts 3-slot tray
    const slots = els.giftsTray.querySelectorAll('.gift-slot');
    const roman = ['I', 'II', 'III'];

    slots.forEach((slotEl, idx) => {
      const wonId = idx === pendingSlotIndex ? null : state.wonIds[idx];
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
      if (isBonusReady) {
        els.spinBtn.disabled = false;
        els.spinBtn.classList.remove('is-done', 'is-spinning');
        els.spinBtnLabel.textContent = 'Бонусная крутка ×1';
        els.spinBtnSubText.textContent = 'Секретный шанс от Деда ✦';
        els.rouletteStatus.textContent = '✦ БОНУСНАЯ КРУТКА! ✦';
      } else if (spinsLeft > 0) {
        els.spinBtn.disabled = false;
        els.spinBtn.classList.remove('is-done', 'is-spinning', 'bonus-appear');
        els.spinBtnLabel.textContent = 'Помолиться ×1';
        els.spinBtnSubText.textContent = `Осталось круток: ${spinsLeft}`;
        els.rouletteStatus.textContent = 'ЗВЁЗДНАЯ РУЛЕТКА';
      } else {
        els.spinBtn.disabled = true;
        els.spinBtn.classList.remove('is-spinning', 'bonus-appear');
        els.spinBtn.classList.add('is-done');
        els.spinBtnLabel.textContent = state.bonusUsed
          ? 'Подарки и бонус получены! 🎄'
          : 'Все 3 подарка получены! 🎄';
        els.spinBtnSubText.textContent = 'Доступных круток больше нет';
        els.rouletteStatus.textContent = 'С НОВЫМ ГОДОМ! ✦';
      }
    }
  }

  function handleSecretReset() {
    if (isSpinning || isClaiming) return;

    cancelTreeFinale();

    // Subtle visual confirmation on the corner snowflake only
    els.secretResetBtn.classList.remove('reset-pulse');
    void els.secretResetBtn.offsetWidth;
    els.secretResetBtn.classList.add('reset-pulse');
    setTimeout(() => els.secretResetBtn.classList.remove('reset-pulse'), 650);

    // Guarantee a DIFFERENT order of the first 2 prizes while keeping "Маленький сюрприз" ALWAYS 3rd!
    state.orderVariant = state.orderVariant === 0 ? 1 : 0;
    state.usedSpins = 0;
    state.wonIds = [];
    state.finaleShown = false;
    state.bonusUnlocked = false;
    state.bonusUsed = false;
    pendingSlotIndex = -1;
    saveState();

    sfx.playResetChime();
    els.rouletteFrame.classList.remove('lock-3', 'lock-4', 'lock-5', 'suspense-pulse');
    updateStaticUI();
    renderIdleReel();
  }

  /* =========================================================
     11. TACTILE BUTTON CLICK ANIMATION & EVENT LISTENERS
     ========================================================= */
  function attachButtonClickFeedback() {
    const selector = '.wish-btn, .claim-btn, .finale-btn, .icon-pill-btn, .close-circle-btn, .skip-btn, .gift-slot.filled';

    document.addEventListener('pointerdown', (e) => {
      const btn = e.target.closest(selector);
      if (!btn || btn.disabled) return;
      btn.classList.remove('btn-click-snap');
      btn.classList.add('btn-pressed');
    });

    const releaseAll = () => {
      document.querySelectorAll('.btn-pressed').forEach((b) => b.classList.remove('btn-pressed'));
    };
    document.addEventListener('pointerup', releaseAll);
    document.addEventListener('pointercancel', releaseAll);

    document.addEventListener('click', (e) => {
      const btn = e.target.closest(selector);
      if (!btn || btn.disabled) return;

      btn.classList.remove('btn-pressed', 'btn-click-snap');
      void btn.offsetWidth;
      btn.classList.add('btn-click-snap');
      setTimeout(() => btn.classList.remove('btn-click-snap'), 360);

      // Luminous Genshin tap ripple expanding from exact tap coordinates
      const rect = btn.getBoundingClientRect();
      const rx = (e.clientX && rect.width) ? e.clientX - rect.left : rect.width / 2;
      const ry = (e.clientY && rect.height) ? e.clientY - rect.top : rect.height / 2;
      const ripple = document.createElement('span');
      ripple.className = 'btn-tap-ripple';
      const sz = Math.max(rect.width, rect.height) * 0.75;
      ripple.style.width = `${sz}px`;
      ripple.style.height = `${sz}px`;
      ripple.style.left = `${rx}px`;
      ripple.style.top = `${ry}px`;
      btn.appendChild(ripple);
      setTimeout(() => ripple.remove(), 500);
    }, true);
  }

  attachButtonClickFeedback();

  els.spinBtn.addEventListener('click', startSpin);
  els.claimBtn.addEventListener('click', closeRevealModal);
  els.thanksSantaBtn.addEventListener('click', closeTreeFinale);

  els.secretResetBtn.addEventListener('click', handleSecretReset);

  els.soundBtn.addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    saveState();
    updateSoundUI();
    bgm.setEnabled(state.soundEnabled);
    sfx.vibrate(14);
  });

  // Auto-start gentle Genshin "В лесу родилась ёлочка" BGM on the very first tap anywhere (iOS Safari safe!)
  const firstInteractionUnlock = () => {
    bgm.startIfEnabled();
    document.removeEventListener('pointerdown', firstInteractionUnlock);
    document.removeEventListener('touchstart', firstInteractionUnlock);
  };
  document.addEventListener('pointerdown', firstInteractionUnlock, { passive: true });
  document.addEventListener('touchstart', firstInteractionUnlock, { passive: true });

  // Pause gently if the phone screen locks / tab switches away
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      bgm.setEnabled(false);
    } else if (state.soundEnabled) {
      bgm.setEnabled(true);
    }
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
