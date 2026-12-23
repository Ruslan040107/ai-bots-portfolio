(() => {
  'use strict';

  const IS_EN = document.documentElement.lang === 'en';
  const RING_CIRCUMFERENCE = 2 * Math.PI * 42;

  const TEXT = IS_EN ? {
    loading: 'Loading...',
    analyzing: 'Analyzing pixels...',
    ready: 'Pixel analysis ready',
    taintedNotice: 'Local file:// mode blocks browser pixel reads on built-in images. Drop your own PNG/JPG/WebP file or generate a test card on Canvas:',
    genSynthetic: 'Generate Canvas test card',
    syntheticLabel: 'Synthetic studio card (3:4)',
    mpName: { wb: 'Wildberries', ozon: 'Ozon' },
    zones: {
      promo: 'Promo tag',
      favorite: 'Favorite heart',
      discount: 'Discount -45%',
      rating: 'Rating ★ 4.9',
      pricebar: { wb: 'WB Wallet bar', ozon: 'Ozon Card bar' }
    },
    badges: {
      wbPromo: 'HIT · SALE',
      ozonPromo: 'SALE',
      wbPrice: 'WB Wallet · 1 290 ₽',
      ozonPrice: 'Ozon Card · 1 290 ₽',
      rating: '4.9 · 1 420'
    },
    stageBadge: {
      saliency: (pts) => `Hotspots: ${pts} · Sobel + Contrast`,
      safezone: (crit, warn) => crit > 0
        ? `Collisions: ${crit} critical${warn ? `, ${warn} minor` : ''}`
        : (warn > 0 ? `Minor overlap: ${warn} zone(s)` : 'All UI safe zones clear'),
      squint: (px, mono) => `Blur ${px.toFixed(1)} px${mono ? ' · Grayscale' : ''}`,
      feed: (mp, stand) => `${mp} 2-col feed · Stand-out ${stand}%`
    },
    verdicts: {
      high: ['Strong mobile CTR readiness', 'Clear hierarchy, low UI overlap, and strong visual separation.'],
      mid: ['Good base, fixable CTR leaks', 'Readable overall, but a few layout or safe-zone tweaks will lift clicks.'],
      low: ['High risk of CTR loss', 'Critical badge overlaps or weak mobile contrast hurt first-second readability.'],
      tainted: ['Preview only (file:// restriction)', 'Upload your own PNG/JPG or open via HTTP to run full pixel CV scoring.']
    },
    subNotes: {
      safe: (maxPct, worst) => maxPct >= 26
        ? `Peak overlap ${maxPct}% under "${worst}"`
        : (maxPct >= 13 ? `Minor overlap ${maxPct}% under "${worst}"` : `Clean margins (max ${maxPct}% under UI)`),
      focal: (span, ratio) => `Luminance span ${Math.round(span * 100)}% · Center focus ${ratio.toFixed(2)}x`,
      clutter: (edgePct, busy) => `Edge density ${edgePct}% · Busy grid cells ${busy}/16`,
      hierarchy: (sqSpan, aspectOk) => `Squint contrast ${Math.round(sqSpan * 100)}% · ${aspectOk ? '3:4 optimal ratio' : 'Non-3:4 aspect'}`
    },
    checklist: {
      aspectSquareTitle: 'Switch canvas from 1:1 to 3:4',
      aspectSquareDesc: (w, h) => `Current size is ${w}x${h}. On WB and Ozon mobile search, 3:4 cards (900x1200 or 1200x1600) occupy up to 25% more vertical feed space.`,
      aspectWideTitle: 'Horizontal framing loses mobile visibility',
      aspectWideDesc: (w, h) => `Current size is ${w}x${h}. Marketplace search crops or shrinks wide images - re-compose vertically in 3:4.`,
      lowResTitle: 'Low source resolution',
      lowResDesc: (w, h) => `Detected ${w}x${h} px. Export at least 900x1200 px (ideally 1200x1600) so WB/Ozon compression does not blur typography.`,
      zoneCritTitle: (name, pct) => `Critical UI overlap: ${name} (${pct}%)`,
      zoneCritDesc: (mp, hint) => `${mp} mobile overlay covers high-contrast pixels here. ${hint}`,
      zoneWarnTitle: (name, pct) => `Borderline UI touch: ${name} (${pct}%)`,
      zoneWarnDesc: (mp, hint) => `Details sit close to the ${mp} badge area. ${hint}`,
      zoneHints: {
        promo: 'Keep headlines and key badges below the top 12% margin.',
        favorite: 'Leave top-right 18x14% empty for the heart button.',
        discount: 'Move benefit tags up by 12-15% above the bottom-left corner.',
        rating: 'Keep the bottom 15% strip free of small text and specs.',
        pricebar: 'Keep the bottom bar area clean so pricing overlays do not clash with text.'
      },
      lowContrastTitle: 'Weak figure-ground contrast',
      lowContrastDesc: (span) => `Luminance span is ${Math.round(span * 100)}%. Darken or lighten the backdrop behind the product and raise headline contrast.`,
      highClutterTitle: 'Overloaded visual density',
      highClutterDesc: (busy, edgePct) => `${busy} of 16 grid zones are packed with dense edges (${edgePct}% edge pixels). Remove secondary badges and leave 25-30% breathing room.`,
      weakSquintTitle: 'Hierarchy collapses in Squint Test',
      weakSquintDesc: () => 'At 4-6 px blur the hero subject blends into the background. Enlarge the main product by 15-20% and simplify background textures.',
      offCenterTitle: 'Attention drifts to card edge',
      offCenterDesc: () => 'The saliency centroid sits near the border. Pull the primary product silhouette closer to the visual center.',
      allGoodSafeTitle: 'UI safe zones are clean',
      allGoodSafeDesc: (mp) => `No critical badge collisions detected for ${mp} mobile layout.`,
      allGoodFocalTitle: 'Strong first-second focal anchor',
      allGoodFocalDesc: () => 'Hero product separates cleanly from the backdrop and survives mobile blur.'
    },
    feed: {
      myFlag: 'YOUR CARD',
      standout: (val) => `Stand-out: ${val}%`,
      searchBySample: {
        'img/wb_serum_vitc_2k.png': 'vitamin c facial serum 30 ml',
        'img/wb_mug_main.jpg': 'stainless thermo mug 450 ml',
        'img/glasses_bento.jpg': 'polarized sunglasses uv400',
        default: 'bestseller catalog search'
      },
      myTitle: 'Your uploaded product card',
      btnLabel: { wb: 'Add to cart', ozon: 'Tomorrow' },
      competitors: [
        { brand: 'LUMI LAB', title: 'Vitamin C 15% Glow Serum 30ml', price: '1 190 ₽', old: '2 490 ₽', disc: '-52%', rating: '4.8', reviews: '2 140', theme: 'yellow', tag: 'HIT 2in1', sub: 'GLOW 24H' },
        { brand: 'NORDIC', title: 'Insulated Thermo Cup Steel 420ml', price: '1 540 ₽', old: '2 800 ₽', disc: '-45%', rating: '4.9', reviews: '980', theme: 'dark', tag: 'STEEL 304', sub: '12H HOT' },
        { brand: 'PURE SKIN', title: 'Hyaluronic Face Dropper Booster', price: '890 ₽', old: '1 690 ₽', disc: '-47%', rating: '4.7', reviews: '3 410', theme: 'white', tag: 'PRO CARE', sub: 'KOREA' },
        { brand: 'OPTICA', title: 'UV400 Polarized Matte Frames', price: '1 380 ₽', old: '2 990 ₽', disc: '-54%', rating: '4.9', reviews: '640', theme: 'coral', tag: 'SALE', sub: 'UV400' },
        { brand: 'AERO TECH', title: 'Daily Matte Care Complex Set', price: '1 050 ₽', old: '1 950 ₽', disc: '-46%', rating: '4.8', reviews: '1 520', theme: 'cyan', tag: 'NEW 2026', sub: 'SET x2' }
      ]
    },
    report: {
      title: 'WB / Ozon Card X-Ray & CTR Audit',
      panelOrig: '1. Original Card',
      panelHeat: '2. Attention Heatmap (Sobel + Contrast)',
      panelSafe: (mp) => `3. ${mp} Safe Zones & Collisions`,
      scoreLabel: 'CTR / Readability Score',
      metricsTitle: 'Measured Pixel Metrics',
      checklistTitle: 'Actionable Fix Checklist',
      subLabels: ['Safe-zone safety', 'Focal contrast', 'Visual clutter', 'Mobile hierarchy'],
      standoutLine: (val) => `Feed stand-out vs 5 competitors: ${val}%`,
      downloaded: (name) => `Saved ${name}`,
      taintedErr: 'Cannot export PNG from file:// sample. Drop your own PNG/JPG or click "Generate Canvas test card".',
      footer: 'Generated locally in browser · ruslan040107.github.io/ai-bots-portfolio'
    }
  } : {
    loading: 'Загрузка...',
    analyzing: 'Считаем пиксели...',
    ready: 'Анализ готов',
    taintedNotice: 'В локальном режиме file:// браузер блокирует чтение пикселей встроенных файлов. Перетащите свой PNG/JPG/WebP или создайте тест-карточку на Canvas:',
    genSynthetic: 'Создать тест-карточку в Canvas',
    syntheticLabel: 'Тестовая студийная карточка (3:4)',
    mpName: { wb: 'Wildberries', ozon: 'Ozon' },
    zones: {
      promo: 'Плашка промо',
      favorite: 'Избранное ♥',
      discount: 'Скидка -45%',
      rating: 'Рейтинг ★ 4.9',
      pricebar: { wb: 'WB Кошелёк', ozon: 'Ozon Карта' }
    },
    badges: {
      wbPromo: 'ХИТ · АКЦИЯ',
      ozonPromo: 'РАСПРОДАЖА',
      wbPrice: 'WB Кошелёк · 1 290 ₽',
      ozonPrice: 'Ozon Карта · 1 290 ₽',
      rating: '4.9 · 1 420'
    },
    stageBadge: {
      saliency: (pts) => `Точек фокуса: ${pts} · Sobel + контраст`,
      safezone: (crit, warn) => crit > 0
        ? `Коллизии: ${crit} критич.${warn ? `, ${warn} спорн.` : ''}`
        : (warn > 0 ? `Спорные касания: ${warn} зон(ы)` : 'Все зоны под плашками чистые'),
      squint: (px, mono) => `Размытие ${px.toFixed(1)} px${mono ? ' · Ч/Б' : ''}`,
      feed: (mp, stand) => `Выдача ${mp} · Заметность ${stand}%`
    },
    verdicts: {
      high: ['Высокая готовность к CTR', 'Силуэт читается с первого взгляда, критичных перекрытий под плашками нет.'],
      mid: ['Хорошая база, есть точки роста', 'Карточка читаема, но точечные правки отступов и контраста поднимут кликабельность.'],
      low: ['Риск потери CTR в выдаче', 'Плашки перекрывают детали или контраст проседает на маленьком экране.'],
      tainted: ['Режим предпросмотра (file://)', 'Перетащите свой PNG/JPG или откройте страницу по HTTP для полного расчёта по пикселям.']
    },
    subNotes: {
      safe: (maxPct, worst) => maxPct >= 26
        ? `Макс. перекрытие ${maxPct}% в зоне «${worst}»`
        : (maxPct >= 13 ? `Касание ${maxPct}% в зоне «${worst}»` : `Отступы чистые (макс. ${maxPct}% под UI)`),
      focal: (span, ratio) => `Диапазон яркости ${Math.round(span * 100)}% · Фокус в центре ${ratio.toFixed(2)}x`,
      clutter: (edgePct, busy) => `Плотность границ ${edgePct}% · Плотных ячеек ${busy}/16`,
      hierarchy: (sqSpan, aspectOk) => `Контраст в прищуре ${Math.round(sqSpan * 100)}% · ${aspectOk ? 'формат 3:4' : 'не 3:4'}`
    },
    checklist: {
      aspectSquareTitle: 'Переведите формат с 1:1 на 3:4',
      aspectSquareDesc: (w, h) => `Сейчас размер ${w}x${h}. В мобильной выдаче WB и Ozon вертикальные карточки 3:4 (900x1200 или 1200x1600) занимают на 25% больше площади экрана.`,
      aspectWideTitle: 'Горизонтальный формат теряет площадь',
      aspectWideDesc: (w, h) => `Сейчас размер ${w}x${h}. Приложение сожмёт или обрежет кадр - пересоберите обложку в вертикаль 3:4.`,
      lowResTitle: 'Низкое разрешение исходника',
      lowResDesc: (w, h) => `Размер ${w}x${h} px. Для чёткого текста после сжатия WB/Ozon загружайте минимум 900x1200 px (оптимально 1200x1600).`,
      zoneCritTitle: (name, pct) => `Критичное перекрытие: ${name} (${pct}%)`,
      zoneCritDesc: (mp, hint) => `Плашка ${mp} попадает на контрастные детали или текст. ${hint}`,
      zoneWarnTitle: (name, pct) => `Опасная близость к зоне: ${name} (${pct}%)`,
      zoneWarnDesc: (mp, hint) => `Элементы подходят вплотную к плашке ${mp}. ${hint}`,
      zoneHints: {
        promo: 'Опустите заголовки и бейджи ниже верхних 12% высоты кадра.',
        favorite: 'Оставьте правый верхний угол (18x14%) пустым под кнопку сердечка.',
        discount: 'Поднимите плашки преимуществ на 12-15% выше левого нижнего угла.',
        rating: 'Не ставьте мелкие подписи и характеристики в нижние 15% обложки.',
        pricebar: 'Освободите нижнюю полосу кадра, чтобы цена площадки не сливалась с текстом.'
      },
      lowContrastTitle: 'Слабый контраст товара и фона',
      lowContrastDesc: (span) => `Диапазон яркости всего ${Math.round(span * 100)}%. Усильте отделение товара светом/тенью и сделайте фон спокойнее.`,
      highClutterTitle: 'Перегруженная инфографика',
      highClutterDesc: (busy, edgePct) => `${busy} из 16 секторов забиты мелкими границами (${edgePct}% пикселей). Уберите лишние иконки и оставьте 25-30% воздуха.`,
      weakSquintTitle: 'Иерархия разваливается в тесте прищуривания',
      weakSquintDesc: () => 'При размытии 4-6 px главный объект сливается с окружением. Укрупните товар на 15-20% и уберите пестроту фона.',
      offCenterTitle: 'Центр внимания смещён к краю',
      offCenterDesc: () => 'Пик салиентности уходит к границе кадра. Верните основной акцент ближе к визуальному центру.',
      allGoodSafeTitle: 'Безопасные зоны соблюдены',
      allGoodSafeDesc: (mp) => `Критичных перекрытий плашками мобильного приложения ${mp} не найдено.`,
      allGoodFocalTitle: 'Сильный акцент в первую секунду',
      allGoodFocalDesc: () => 'Главный товар хорошо отделяется от фона и сохраняет читаемый силуэт при скролле.'
    },
    feed: {
      myFlag: 'ВАША КАРТОЧКА',
      standout: (val) => `Заметность: ${val}%`,
      searchBySample: {
        'img/wb_serum_vitc_2k.png': 'сыворотка витамин с для лица',
        'img/wb_mug_main.jpg': 'термокружка непроливайка 450 мл',
        'img/glasses_bento.jpg': 'солнцезащитные очки uv400',
        default: 'популярные товары в каталоге'
      },
      myTitle: 'Ваша загруженная карточка товара',
      btnLabel: { wb: 'В корзину', ozon: 'Завтра' },
      competitors: [
        { brand: 'LUMI LAB', title: 'Сыворотка Vitamin C 15% для сияния 30мл', price: '1 190 ₽', old: '2 490 ₽', disc: '-52%', rating: '4.8', reviews: '2 140', theme: 'yellow', tag: 'ХИТ 2в1', sub: 'СИЯНИЕ 24Ч' },
        { brand: 'NORDIC', title: 'Термокружка стальная 420 мл с клапаном', price: '1 540 ₽', old: '2 800 ₽', disc: '-45%', rating: '4.9', reviews: '980', theme: 'dark', tag: 'СТАЛЬ 304', sub: '12Ч ТЕПЛА' },
        { brand: 'PURE SKIN', title: 'Сыворотка с гиалуроновой кислотой', price: '890 ₽', old: '1 690 ₽', disc: '-47%', rating: '4.7', reviews: '3 410', theme: 'white', tag: 'УХОД PRO', sub: 'КОРЕЯ' },
        { brand: 'OPTICA', title: 'Очки солнцезащитные поляризация UV400', price: '1 380 ₽', old: '2 990 ₽', disc: '-54%', rating: '4.9', reviews: '640', theme: 'coral', tag: 'АКЦИЯ', sub: 'UV400' },
        { brand: 'AERO CARE', title: 'Набор для ухода базовый 2 средства', price: '1 050 ₽', old: '1 950 ₽', disc: '-46%', rating: '4.8', reviews: '1 520', theme: 'cyan', tag: 'НОВИНКА', sub: 'НАБОР x2' }
      ]
    },
    report: {
      title: 'Рентген карточек WB / Ozon - Отчёт аудита CTR',
      panelOrig: '1. Исходная карточка',
      panelHeat: '2. Тепловая карта внимания (Sobel + контраст)',
      panelSafe: (mp) => `3. Безопасные зоны ${mp} и коллизии`,
      scoreLabel: 'Итоговый балл CTR / читаемости',
      metricsTitle: 'Измеренные метрики по пикселям',
      checklistTitle: 'План правок по замерам',
      subLabels: ['Безопасные зоны', 'Контраст фокуса', 'Чистота композиции', 'Мобильная иерархия'],
      standoutLine: (val) => `Заметность в выдаче среди 5 конкурентов: ${val}%`,
      downloaded: (name) => `Отчёт сохранён: ${name}`,
      taintedErr: 'В режиме file:// нельзя экспортировать встроенный пример. Загрузите свой PNG/JPG или нажмите «Создать тест-карточку в Canvas».',
      footer: 'Рассчитано локально в браузере · ruslan040107.github.io/ai-bots-portfolio'
    }
  };

  // Normalized [x, y, w, h] mobile card UI safe zones for WB and Ozon
  const MARKETPLACE_ZONES = {
    wb: [
      { id: 'promo', x: 0.03, y: 0.025, w: 0.36, h: 0.075, weight: 1.15 },
      { id: 'favorite', x: 0.81, y: 0.025, w: 0.16, h: 0.115, weight: 0.8 },
      { id: 'discount', x: 0.03, y: 0.76, w: 0.25, h: 0.078, weight: 1.3 },
      { id: 'rating', x: 0.03, y: 0.86, w: 0.42, h: 0.095, weight: 1.0 },
      { id: 'pricebar', x: 0.49, y: 0.855, w: 0.48, h: 0.105, weight: 1.25 }
    ],
    ozon: [
      { id: 'promo', x: 0.03, y: 0.025, w: 0.38, h: 0.075, weight: 1.15 },
      { id: 'favorite', x: 0.81, y: 0.025, w: 0.16, h: 0.115, weight: 0.8 },
      { id: 'discount', x: 0.03, y: 0.745, w: 0.24, h: 0.078, weight: 1.3 },
      { id: 'pricebar', x: 0.03, y: 0.845, w: 0.61, h: 0.11, weight: 1.3 },
      { id: 'rating', x: 0.67, y: 0.855, w: 0.30, h: 0.098, weight: 0.95 }
    ]
  };

  // DOM References
  const $ = (id) => document.getElementById(id);
  const dropZone = $('dropZone');
  const fileInput = $('fileInput');
  const fileStatus = $('fileStatus');
  const stageCanvas = $('stageCanvas');
  const stageCtx = stageCanvas.getContext('2d');
  const canvasFrame = $('canvasFrame');
  const feedStage = $('feedStage');
  const feedPhone = $('feedPhone');
  const feedBrandTag = $('feedBrandTag');
  const feedSearchText = $('feedSearchText');
  const feedGrid = $('feedGrid');
  const stageMeta = $('stageMeta');
  const stageBadge = $('stageBadge');

  const ctrlPanels = {
    saliency: $('ctrlSaliency'),
    safezone: $('ctrlSafezone'),
    squint: $('ctrlSquint'),
    feed: $('ctrlFeed')
  };

  const heatmapOpacityInput = $('heatmapOpacity');
  const heatmapOpacityVal = $('heatmapOpacityVal');
  const showHotspotsInput = $('showHotspots');
  const showBadgesInput = $('showBadges');
  const showCollisionsInput = $('showCollisions');
  const zonePills = $('zonePills');
  const squintBlurInput = $('squintBlur');
  const squintBlurVal = $('squintBlurVal');
  const squintMonoInput = $('squintMono');
  const squintThumbInput = $('squintThumb');
  const shuffleFeedBtn = $('shuffleFeedBtn');
  const highlightMyCardInput = $('highlightMyCard');
  const feedStandoutBadge = $('feedStandoutBadge');

  const scoreRingProgress = $('scoreRingProgress');
  const totalScoreVal = $('totalScoreVal');
  const scoreVerdict = $('scoreVerdict');
  const scoreSummary = $('scoreSummary');
  const checklistList = $('checklistList');
  const downloadReportBtn = $('downloadReportBtn');
  const reportStatus = $('reportStatus');

  const sampleButtons = [...document.querySelectorAll('.sample-btn')];
  const mpButtons = [...document.querySelectorAll('.mp-btn')];
  const modeTabs = [...document.querySelectorAll('.mode-tab')];
  const squintPresets = [...document.querySelectorAll('.squint-preset')];

  // Application State
  const state = {
    img: null,
    imgSrc: '',
    sampleKey: 'img/wb_serum_vitc_2k.png',
    label: '',
    tainted: false,
    mode: 'saliency',
    marketplace: 'wb',
    heatmapOpacity: 0.62,
    showHotspots: true,
    showBadges: true,
    showCollisions: true,
    squintBlur: 4.0,
    squintMono: false,
    squintThumb: false,
    userFeedSlot: 1,
    highlightMyCard: true,
    analysis: null,
    competitorCards: []
  };

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function percentile(arr, p) {
    const step = Math.max(1, Math.floor(arr.length / 4096));
    const sample = [];
    for (let i = 0; i < arr.length; i += step) sample.push(arr[i]);
    sample.sort((a, b) => a - b);
    const idx = clamp(Math.floor(p * (sample.length - 1)), 0, sample.length - 1);
    return sample[idx];
  }

  // Fast O(N) 2D summed-area table for local neighborhood mean queries
  function buildIntegral(arr, w, h) {
    const stride = w + 1;
    const sat = new Float64Array(stride * (h + 1));
    for (let y = 1; y <= h; y++) {
      let rowSum = 0;
      const srcOff = (y - 1) * w;
      const dstOff = y * stride;
      const prevOff = (y - 1) * stride;
      for (let x = 1; x <= w; x++) {
        rowSum += arr[srcOff + x - 1];
        sat[dstOff + x] = sat[prevOff + x] + rowSum;
      }
    }
    return sat;
  }

  function queryBoxMean(sat, w, h, x, y, r) {
    const x0 = Math.max(0, x - r);
    const y0 = Math.max(0, y - r);
    const x1 = Math.min(w, x + r + 1);
    const y1 = Math.min(h, y + r + 1);
    const stride = w + 1;
    const sum = sat[y1 * stride + x1] - sat[y0 * stride + x1] - sat[y1 * stride + x0] + sat[y0 * stride + x0];
    return sum / ((x1 - x0) * (y1 - y0));
  }

  // Fast 2-pass separable box blur on Float32Array
  function separableBlur(src, w, h, radius) {
    const tmp = new Float32Array(w * h);
    const out = new Float32Array(w * h);
    const r = Math.max(1, radius);

    // Horizontal pass
    for (let y = 0; y < h; y++) {
      const row = y * w;
      let sum = 0;
      let count = 0;
      for (let x = 0; x <= Math.min(r, w - 1); x++) {
        sum += src[row + x];
        count++;
      }
      for (let x = 0; x < w; x++) {
        tmp[row + x] = sum / count;
        const addX = x + r + 1;
        const remX = x - r;
        if (addX < w) { sum += src[row + addX]; count++; }
        if (remX >= 0) { sum -= src[row + remX]; count--; }
      }
    }

    // Vertical pass
    for (let x = 0; x < w; x++) {
      let sum = 0;
      let count = 0;
      for (let y = 0; y <= Math.min(r, h - 1); y++) {
        sum += tmp[y * w + x];
        count++;
      }
      for (let y = 0; y < h; y++) {
        out[y * w + x] = sum / count;
        const addY = y + r + 1;
        const remY = y - r;
        if (addY < h) { sum += tmp[addY * w + x]; count++; }
        if (remY >= 0) { sum -= tmp[remY * w + x]; count--; }
      }
    }
    return out;
  }

  // Perceptual 5-stop thermal colormap (indigo -> crimson -> orange -> bright yellow)
  function saliencyColor(t) {
    const stops = [
      [0.00, 21, 15, 62, 18],
      [0.25, 108, 26, 110, 125],
      [0.52, 218, 54, 48, 195],
      [0.78, 248, 160, 24, 228],
      [1.00, 255, 246, 122, 245]
    ];
    const v = clamp(t, 0, 1);
    for (let i = 0; i < stops.length - 1; i++) {
      const a = stops[i];
      const b = stops[i + 1];
      if (v <= b[0]) {
        const f = (v - a[0]) / (b[0] - a[0]);
        return [
          Math.round(a[1] + (b[1] - a[1]) * f),
          Math.round(a[2] + (b[2] - a[2]) * f),
          Math.round(a[3] + (b[3] - a[3]) * f),
          Math.round(a[4] + (b[4] - a[4]) * f)
        ];
      }
    }
    return [255, 246, 122, 245];
  }

  function zoneName(id, mp) {
    if (id === 'pricebar') return TEXT.zones.pricebar[mp];
    return TEXT.zones[id] || id;
  }

  function formatAspect(w, h) {
    const r = w / h;
    if (Math.abs(r - 0.75) < 0.06) return '3:4';
    if (Math.abs(r - 1.0) < 0.06) return '1:1';
    if (Math.abs(r - 0.8) < 0.05) return '4:5';
    if (Math.abs(r - 1.333) < 0.08) return '4:3';
    if (Math.abs(r - 0.5625) < 0.05) return '9:16';
    return `${r.toFixed(2)}:1`;
  }

  // Generate 5 procedural realistic marketplace competitor cards (100% offline, never taints)
  function buildCompetitorCards() {
    if (state.competitorCards.length) return state.competitorCards;

    const palette = {
      yellow: { bg1: '#ffe14d', bg2: '#f6b800', accent: '#1b1d22', pill: '#cb11ab', text: '#16161a', prod: '#ffffff', lum: 0.78, rg: 0.14, by: -0.45, chr: 0.72 },
      dark:   { bg1: '#232833', bg2: '#11141a', accent: '#62e0b4', pill: '#2962ff', text: '#f6f8fa', prod: '#d5dde6', lum: 0.18, rg: -0.02, by: 0.04, chr: 0.18 },
      white:  { bg1: '#f8f9fb', bg2: '#e7ebf0', accent: '#005bff', pill: '#f91155', text: '#1d242e', prod: '#63a4ff', lum: 0.88, rg: -0.02, by: 0.05, chr: 0.14 },
      coral:  { bg1: '#ff7a6b', bg2: '#d93d5a', accent: '#fff6d1', pill: '#1e1b26', text: '#ffffff', prod: '#272930', lum: 0.52, rg: 0.42, by: -0.08, chr: 0.62 },
      cyan:   { bg1: '#d8f3f8', bg2: '#89d4e8', accent: '#0d4766', pill: '#ff5722', text: '#0f2c3c', prod: '#1b6488', lum: 0.73, rg: -0.22, by: 0.24, chr: 0.44 }
    };

    state.competitorCards = TEXT.feed.competitors.map((c, idx) => {
      const p = palette[c.theme];
      const cv = document.createElement('canvas');
      cv.width = 240;
      cv.height = 320;
      const g = cv.getContext('2d');

      const grad = g.createLinearGradient(0, 0, 240, 320);
      grad.addColorStop(0, p.bg1);
      grad.addColorStop(1, p.bg2);
      g.fillStyle = grad;
      g.fillRect(0, 0, 240, 320);

      // Decorative studio circle glow
      g.fillStyle = c.theme === 'dark' ? 'rgba(98,224,180,0.14)' : 'rgba(255,255,255,0.28)';
      g.beginPath();
      g.arc(130, 175, 86, 0, Math.PI * 2);
      g.fill();

      // Stylized product silhouette per competitor
      g.save();
      g.shadowColor = 'rgba(0,0,0,0.22)';
      g.shadowBlur = 18;
      g.shadowOffsetY = 10;
      g.fillStyle = p.prod;
      if (idx % 3 === 0) {
        // Bottle + dropper
        roundRect(g, 88, 122, 64, 134, 16);
        g.fill();
        g.fillStyle = p.accent;
        roundRect(g, 102, 86, 36, 36, 8);
        g.fill();
        g.fillStyle = c.theme === 'yellow' ? '#1c1d22' : '#ffffff';
        g.fillRect(96, 152, 48, 52);
      } else if (idx % 3 === 1) {
        // Cylindrical mug / tumbler
        roundRect(g, 76, 106, 88, 152, 20);
        g.fill();
        g.fillStyle = p.accent;
        roundRect(g, 72, 96, 96, 20, 9);
        g.fill();
      } else {
        // Box + sunglasses / care kit
        roundRect(g, 56, 132, 128, 106, 18);
        g.fill();
        g.fillStyle = p.accent;
        g.beginPath();
        g.arc(96, 184, 24, 0, Math.PI * 2);
        g.arc(146, 184, 24, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();

      // Top marketing banner typical of noisy WB/Ozon listings
      g.fillStyle = p.pill;
      roundRect(g, 14, 16, 104, 28, 9);
      g.fill();
      g.fillStyle = '#ffffff';
      g.font = '800 13px Manrope, Arial, sans-serif';
      g.fillText(c.tag, 24, 35);

      // Headline & sub badge
      g.fillStyle = p.text;
      g.font = '800 19px Manrope, Arial, sans-serif';
      g.fillText(c.brand, 16, 74);

      g.fillStyle = c.theme === 'dark' ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.82)';
      roundRect(g, 136, 256, 88, 28, 9);
      g.fill();
      g.fillStyle = c.theme === 'dark' ? '#ffffff' : '#1b1d22';
      g.font = '800 12px Manrope, Arial, sans-serif';
      g.fillText(c.sub, 146, 274);

      return {
        ...c,
        dataUrl: cv.toDataURL('image/png'),
        stats: { lum: p.lum, rg: p.rg, by: p.by, chr: p.chr }
      };
    });

    return state.competitorCards;
  }

  function roundRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  // Core Client-Side Computer Vision Pipeline
  function analyzeImage(img) {
    const maxDim = 360;
    const natW = img.naturalWidth || img.width;
    const natH = img.naturalHeight || img.height;
    const scale = Math.min(1, maxDim / Math.max(natW, natH));
    const aw = Math.max(48, Math.round(natW * scale));
    const ah = Math.max(48, Math.round(natH * scale));

    const off = document.createElement('canvas');
    off.width = aw;
    off.height = ah;
    const octx = off.getContext('2d', { willReadFrequently: true });
    octx.drawImage(img, 0, 0, aw, ah);

    // This throws SecurityError ONLY if opened under file:// with a relative sample image
    const imgData = octx.getImageData(0, 0, aw, ah);
    const data = imgData.data;
    const N = aw * ah;

    const lum = new Float32Array(N);
    const chroma = new Float32Array(N);
    const rg = new Float32Array(N);
    const by = new Float32Array(N);

    let sumLum = 0;
    let sumChr = 0;
    let sumRg = 0;
    let sumBy = 0;

    for (let i = 0, p = 0; i < N; i++, p += 4) {
      const r = data[p] / 255;
      const g = data[p + 1] / 255;
      const b = data[p + 2] / 255;
      const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      const mx = r > g ? (r > b ? r : b) : (g > b ? g : b);
      const mn = r < g ? (r < b ? r : b) : (g < b ? g : b);
      const c = mx - mn;
      const oRG = r - g;
      const oBY = b - 0.5 * (r + g);

      lum[i] = l;
      chroma[i] = c;
      rg[i] = oRG;
      by[i] = oBY;
      sumLum += l;
      sumChr += c;
      sumRg += oRG;
      sumBy += oBY;
    }

    const avgStats = {
      lum: sumLum / N,
      chr: sumChr / N,
      rg: sumRg / N,
      by: sumBy / N
    };

    // 1. Real 3x3 Sobel edge gradient magnitude on luminance
    const sobel = new Float32Array(N);
    let edgePixels = 0;
    for (let y = 1; y < ah - 1; y++) {
      const row = y * aw;
      for (let x = 1; x < aw - 1; x++) {
        const tl = lum[row - aw + x - 1];
        const tc = lum[row - aw + x];
        const tr = lum[row - aw + x + 1];
        const ml = lum[row + x - 1];
        const mr = lum[row + x + 1];
        const bl = lum[row + aw + x - 1];
        const bc = lum[row + aw + x];
        const br = lum[row + aw + x + 1];

        const gx = -tl + tr - 2 * ml + 2 * mr - bl + br;
        const gy = -tl - 2 * tc - tr + bl + 2 * bc + br;
        const mag = Math.min(1, Math.hypot(gx, gy) * 0.42);
        sobel[row + x] = mag;
        if (mag > 0.20) edgePixels++;
      }
    }

    // 2. Multi-scale Local Luminance & Color Contrast via Summed-Area Tables
    const satLum = buildIntegral(lum, aw, ah);
    const satRg = buildIntegral(rg, aw, ah);
    const satBy = buildIntegral(by, aw, ah);
    const rSmall = Math.max(8, Math.round(Math.min(aw, ah) * 0.065));
    const rLarge = Math.max(18, Math.round(Math.min(aw, ah) * 0.165));

    const localContrast = new Float32Array(N);
    const rawSal = new Float32Array(N);

    for (let y = 0; y < ah; y++) {
      const row = y * aw;
      for (let x = 0; x < aw; x++) {
        const idx = row + x;
        const mLum1 = queryBoxMean(satLum, aw, ah, x, y, rSmall);
        const mLum2 = queryBoxMean(satLum, aw, ah, x, y, rLarge);
        const mRg1 = queryBoxMean(satRg, aw, ah, x, y, rSmall);
        const mBy1 = queryBoxMean(satBy, aw, ah, x, y, rSmall);

        const lc = Math.min(1,
          Math.abs(lum[idx] - mLum1) * 1.45 +
          Math.abs(lum[idx] - mLum2) * 1.15 +
          (Math.abs(rg[idx] - mRg1) + Math.abs(by[idx] - mBy1)) * 0.85
        );
        localContrast[idx] = lc;
        rawSal[idx] = 0.42 * sobel[idx] + 0.36 * lc + 0.22 * chroma[idx];
      }
    }

    // Smooth saliency into human-vision fixation heat clouds
    const blurRad = Math.max(4, Math.round(Math.min(aw, ah) * 0.024));
    const smooth1 = separableBlur(rawSal, aw, ah, blurRad);
    const smooth2 = separableBlur(smooth1, aw, ah, blurRad);

    const p05Sal = percentile(smooth2, 0.05);
    const p99Sal = Math.max(p05Sal + 0.04, percentile(smooth2, 0.99));
    const saliency = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      saliency[i] = clamp((smooth2[i] - p05Sal) / (p99Sal - p05Sal), 0, 1);
    }

    // Build pre-rendered heatmap canvas
    const heatCanvas = document.createElement('canvas');
    heatCanvas.width = aw;
    heatCanvas.height = ah;
    const hctx = heatCanvas.getContext('2d');
    const heatImg = hctx.createImageData(aw, ah);
    const hd = heatImg.data;
    for (let i = 0, p = 0; i < N; i++, p += 4) {
      const [r, g, b, a] = saliencyColor(saliency[i]);
      hd[p] = r;
      hd[p + 1] = g;
      hd[p + 2] = b;
      hd[p + 3] = a;
    }
    hctx.putImageData(heatImg, 0, 0);

    // Compute Attention Centroid & Top-3 Fixation Hotspots (NMS)
    let wxSum = 0;
    let wySum = 0;
    let wTotal = 0;
    const candidates = [];
    const strideStep = 4;

    for (let y = 2; y < ah - 2; y += strideStep) {
      for (let x = 2; x < aw - 2; x += strideStep) {
        const v = saliency[y * aw + x];
        if (v >= 0.72) {
          const wgt = v * v;
          wxSum += x * wgt;
          wySum += y * wgt;
          wTotal += wgt;
        }
        if (v >= 0.62) {
          candidates.push({ x, y, v });
        }
      }
    }

    const focalPoint = wTotal > 0
      ? { x: (wxSum / wTotal) / aw, y: (wySum / wTotal) / ah }
      : { x: 0.5, y: 0.48 };

    candidates.sort((a, b) => b.v - a.v);
    const hotspots = [];
    const minDist = Math.min(aw, ah) * 0.22;
    for (const c of candidates) {
      if (hotspots.length >= 3) break;
      const tooClose = hotspots.some((h) => Math.hypot(h.px - c.x, h.py - c.y) < minDist);
      if (!tooClose) {
        hotspots.push({ px: c.x, py: c.y, x: c.x / aw, y: c.y / ah, v: c.v });
      }
    }

    // Perimeter background baseline luminance (outer 3% frame)
    let bgSum = 0;
    let bgCnt = 0;
    const padX = Math.max(2, Math.round(aw * 0.03));
    const padY = Math.max(2, Math.round(ah * 0.03));
    for (let y = 0; y < ah; y++) {
      for (let x = 0; x < aw; x++) {
        if (x < padX || x >= aw - padX || y < padY || y >= ah - padY) {
          bgSum += lum[y * aw + x];
          bgCnt++;
        }
      }
    }
    const bgLum = bgCnt > 0 ? bgSum / bgCnt : 0.5;

    // Evaluate collisions for BOTH marketplaces (WB & Ozon)
    const collisionsByMp = {
      wb: measureMarketplaceZones('wb', aw, ah, sobel, localContrast, saliency, lum, bgLum),
      ozon: measureMarketplaceZones('ozon', aw, ah, sobel, localContrast, saliency, lum, bgLum)
    };

    // Sub-score 2: Focal Contrast (luminance dynamic range + center vs border saliency + subject separation)
    const lumP05 = percentile(lum, 0.05);
    const lumP95 = percentile(lum, 0.95);
    const lumSpan = lumP95 - lumP05;

    let centerSal = 0, centerCnt = 0, outerSal = 0, outerCnt = 0;
    let hiLumSum = 0, hiCnt = 0, loLumSum = 0, loCnt = 0;
    let hiChrSum = 0, loChrSum = 0;

    for (let y = 0; y < ah; y++) {
      const ny = y / ah;
      const row = y * aw;
      for (let x = 0; x < aw; x++) {
        const nx = x / aw;
        const idx = row + x;
        const s = saliency[idx];
        if (nx >= 0.14 && nx <= 0.86 && ny >= 0.12 && ny <= 0.78) {
          centerSal += s;
          centerCnt++;
        } else {
          outerSal += s;
          outerCnt++;
        }
        if (s >= 0.68) {
          hiLumSum += lum[idx];
          hiChrSum += chroma[idx];
          hiCnt++;
        } else if (s <= 0.25) {
          loLumSum += lum[idx];
          loChrSum += chroma[idx];
          loCnt++;
        }
      }
    }

    const centerRatio = (centerSal / Math.max(1, centerCnt)) / Math.max(0.08, outerSal / Math.max(1, outerCnt));
    const fgSep = hiCnt > 10 && loCnt > 10
      ? Math.abs((hiLumSum / hiCnt) - (loLumSum / loCnt)) + 0.5 * Math.abs((hiChrSum / hiCnt) - (loChrSum / loCnt))
      : 0.25;

    const focalScore = Math.round(clamp(
      clamp(lumSpan / 0.72, 0, 1) * 42 +
      clamp((centerRatio - 0.65) / 1.35, 0, 1) * 34 +
      clamp(fgSep / 0.45, 0, 1) * 24,
      15, 100
    ));

    // Sub-score 3: Visual Clutter (4x4 cell busyness + global edge fraction)
    const edgeFraction = edgePixels / N;
    let busyCells = 0;
    const cellW = aw / 4;
    const cellH = ah / 4;
    for (let gy = 0; gy < 4; gy++) {
      for (let gx = 0; gx < 4; gx++) {
        const x0 = Math.floor(gx * cellW);
        const x1 = Math.floor((gx + 1) * cellW);
        const y0 = Math.floor(gy * cellH);
        const y1 = Math.floor((gy + 1) * cellH);
        let cEdge = 0;
        let cTot = 0;
        for (let y = y0; y < y1; y++) {
          const rOff = y * aw;
          for (let x = x0; x < x1; x++) {
            if (sobel[rOff + x] > 0.20) cEdge++;
            cTot++;
          }
        }
        if (cEdge / Math.max(1, cTot) > 0.14) busyCells++;
      }
    }

    let clutterScore = 95;
    if (edgeFraction < 0.012) {
      clutterScore = 45; // Nearly blank / empty frame
    } else {
      const overEdgePenalty = Math.max(0, edgeFraction - 0.16) * 210;
      const busyPenalty = Math.max(0, busyCells - 7) * 5.2;
      clutterScore = Math.round(clamp(96 - overEdgePenalty - busyPenalty, 18, 98));
    }

    // Sub-score 4: Mobile Hierarchy (Squint blur survival + aspect efficiency)
    const squintRad = Math.max(6, Math.round(Math.min(aw, ah) * 0.036));
    const lumBlur1 = separableBlur(lum, aw, ah, squintRad);
    const lumBlur = separableBlur(lumBlur1, aw, ah, squintRad);
    const squintSpan = percentile(lumBlur, 0.95) - percentile(lumBlur, 0.05);

    // Measure how focused top saliency remains (coherence vs scattered fragments)
    const focalDistCenter = Math.hypot(focalPoint.x - 0.5, focalPoint.y - 0.47);
    const aspectRatio = natW / natH;
    const aspectOk = aspectRatio >= 0.68 && aspectRatio <= 0.82;
    const aspectPenalty = aspectOk ? 0 : (Math.abs(aspectRatio - 1.0) < 0.08 ? 7 : 15);

    const hierarchyScore = Math.round(clamp(
      clamp(squintSpan / 0.56, 0, 1) * 58 +
      clamp(1 - focalDistCenter * 1.45, 0.25, 1) * 26 +
      clamp((centerRatio - 0.5) / 1.2, 0.15, 1) * 16 -
      aspectPenalty,
      18, 100
    ));

    // Compute real Feed Stand-Out Contrast against the 5 competitor cards
    const comps = buildCompetitorCards();
    let distSum = 0;
    for (const c of comps) {
      const d = Math.hypot(
        (avgStats.lum - c.stats.lum) * 1.35,
        (avgStats.rg - c.stats.rg) * 1.1,
        (avgStats.by - c.stats.by) * 1.1,
        (avgStats.chr - c.stats.chr) * 0.9
      );
      distSum += d;
    }
    const avgDist = distSum / comps.length;
    const feedStandout = Math.round(clamp(avgDist * 135, 22, 98));

    return {
      natW,
      natH,
      aw,
      ah,
      aspectRatio,
      aspectStr: formatAspect(natW, natH),
      aspectOk,
      heatCanvas,
      focalPoint,
      hotspots,
      collisionsByMp,
      lumSpan,
      centerRatio,
      edgePct: Math.round(edgeFraction * 100),
      busyCells,
      squintSpan,
      focalScore,
      clutterScore,
      hierarchyScore,
      feedStandout
    };
  }

  function measureMarketplaceZones(mp, aw, ah, sobel, localContrast, saliency, lum, bgLum) {
    const defs = MARKETPLACE_ZONES[mp];
    let weightedSum = 0;
    let totalWeight = 0;

    const zones = defs.map((z) => {
      const x0 = clamp(Math.floor(z.x * aw), 0, aw - 1);
      const y0 = clamp(Math.floor(z.y * ah), 0, ah - 1);
      const x1 = clamp(Math.ceil((z.x + z.w) * aw), x0 + 1, aw);
      const y1 = clamp(Math.ceil((z.y + z.h) * ah), y0 + 1, ah);

      let colliding = 0;
      let total = 0;
      for (let y = y0; y < y1; y++) {
        const rOff = y * aw;
        for (let x = x0; x < x1; x++) {
          const idx = rOff + x;
          const isDetail = sobel[idx] > 0.16 ||
            (localContrast[idx] > 0.15 && Math.abs(lum[idx] - bgLum) > 0.16) ||
            saliency[idx] > 0.56;
          if (isDetail) colliding++;
          total++;
        }
      }

      const pct = Math.round((colliding / Math.max(1, total)) * 100);
      const severity = pct >= 26 ? 'crit' : (pct >= 13 ? 'warn' : 'safe');
      weightedSum += pct * z.weight;
      totalWeight += z.weight;

      return {
        ...z,
        name: zoneName(z.id, mp),
        pct,
        severity
      };
    });

    const weightedAvg = weightedSum / Math.max(1, totalWeight);
    const critCount = zones.filter((z) => z.severity === 'crit').length;
    const warnCount = zones.filter((z) => z.severity === 'warn').length;
    const worst = [...zones].sort((a, b) => b.pct - a.pct)[0];
    const safeScore = Math.round(clamp(100 - weightedAvg * 1.95 - critCount * 5, 14, 100));

    return { zones, critCount, warnCount, worst, safeScore };
  }

  function getActiveScores() {
    const a = state.analysis;
    if (!a) return null;
    const mpData = a.collisionsByMp[state.marketplace];
    const total = Math.round(
      0.30 * mpData.safeScore +
      0.25 * a.focalScore +
      0.20 * a.clutterScore +
      0.25 * a.hierarchyScore
    );
    return {
      total,
      safe: mpData.safeScore,
      focal: a.focalScore,
      clutter: a.clutterScore,
      hierarchy: a.hierarchyScore,
      mpData
    };
  }

  function buildChecklist() {
    const a = state.analysis;
    const scores = getActiveScores();
    if (!a || !scores) return [];

    const items = [];
    const mpLabel = TEXT.mpName[state.marketplace];
    const cl = TEXT.checklist;

    // 1. Safe-zone collisions (top offending badges)
    const sortedZones = [...scores.mpData.zones].sort((x, y) => y.pct - x.pct);
    for (const z of sortedZones) {
      if (z.severity === 'crit') {
        items.push({
          sev: 'crit',
          title: cl.zoneCritTitle(z.name, z.pct),
          desc: cl.zoneCritDesc(mpLabel, cl.zoneHints[z.id] || '')
        });
      } else if (z.severity === 'warn' && items.length < 3) {
        items.push({
          sev: 'warn',
          title: cl.zoneWarnTitle(z.name, z.pct),
          desc: cl.zoneWarnDesc(mpLabel, cl.zoneHints[z.id] || '')
        });
      }
    }

    // 2. Aspect ratio & resolution checks
    if (!a.aspectOk) {
      if (Math.abs(a.aspectRatio - 1.0) < 0.08) {
        items.push({ sev: 'warn', title: cl.aspectSquareTitle, desc: cl.aspectSquareDesc(a.natW, a.natH) });
      } else if (a.aspectRatio > 1.05) {
        items.push({ sev: 'crit', title: cl.aspectWideTitle, desc: cl.aspectWideDesc(a.natW, a.natH) });
      }
    }
    if (Math.min(a.natW, a.natH) < 720) {
      items.push({ sev: 'warn', title: cl.lowResTitle, desc: cl.lowResDesc(a.natW, a.natH) });
    }

    // 3. Contrast, clutter, squint hierarchy checks
    if (a.focalScore < 65) {
      items.push({ sev: a.focalScore < 45 ? 'crit' : 'warn', title: cl.lowContrastTitle, desc: cl.lowContrastDesc(a.lumSpan) });
    }
    if (a.clutterScore < 68) {
      items.push({ sev: a.clutterScore < 48 ? 'crit' : 'warn', title: cl.highClutterTitle, desc: cl.highClutterDesc(a.busyCells, a.edgePct) });
    }
    if (a.hierarchyScore < 64) {
      items.push({ sev: 'warn', title: cl.weakSquintTitle, desc: cl.weakSquintDesc() });
    }
    if (Math.hypot(a.focalPoint.x - 0.5, a.focalPoint.y - 0.47) > 0.25) {
      items.push({ sev: 'warn', title: cl.offCenterTitle, desc: cl.offCenterDesc() });
    }

    // Positive confirmations when clean
    if (scores.mpData.critCount === 0 && scores.mpData.warnCount === 0) {
      items.push({ sev: 'ok', title: cl.allGoodSafeTitle, desc: cl.allGoodSafeDesc(mpLabel) });
    }
    if (a.focalScore >= 75 && a.hierarchyScore >= 72) {
      items.push({ sev: 'ok', title: cl.allGoodFocalTitle, desc: cl.allGoodFocalDesc() });
    }

    const order = { crit: 0, warn: 1, ok: 2 };
    items.sort((x, y) => order[x.sev] - order[y.sev]);
    return items.slice(0, 5);
  }

  // Draw Marketplace UI Overlay + Collision Highlights onto any canvas context
  function drawSafeZoneOverlay(ctx, w, h, mp, mpData, opts = { badges: true, collisions: true }) {
    const isWB = mp === 'wb';
    const scale = Math.min(w, h) / 480;

    // 1. Highlight detected pixel collisions first (behind badges)
    if (opts.collisions && mpData) {
      for (const z of mpData.zones) {
        const rx = z.x * w;
        const ry = z.y * h;
        const rw = z.w * w;
        const rh = z.h * h;

        const strokeColor = z.severity === 'crit' ? '#e53935' : (z.severity === 'warn' ? '#f39c12' : '#26825b');
        const fillColor = z.severity === 'crit'
          ? 'rgba(229, 57, 53, 0.28)'
          : (z.severity === 'warn' ? 'rgba(243, 156, 18, 0.22)' : 'rgba(38, 130, 91, 0.10)');

        ctx.save();
        roundRect(ctx, rx, ry, rw, rh, 10 * scale);
        ctx.fillStyle = fillColor;
        ctx.fill();

        if (z.severity !== 'safe') {
          ctx.clip();
          ctx.strokeStyle = z.severity === 'crit' ? 'rgba(229,57,53,0.45)' : 'rgba(243,156,18,0.4)';
          ctx.lineWidth = 2 * scale;
          const step = 11 * scale;
          for (let d = -rh; d < rw + rh; d += step) {
            ctx.beginPath();
            ctx.moveTo(rx + d, ry);
            ctx.lineTo(rx + d - rh, ry + rh);
            ctx.stroke();
          }
        }
        ctx.restore();

        ctx.save();
        roundRect(ctx, rx, ry, rw, rh, 10 * scale);
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = (z.severity === 'crit' ? 2.5 : 1.75) * scale;
        ctx.setLineDash(z.severity === 'safe' ? [5 * scale, 4 * scale] : []);
        ctx.stroke();
        ctx.restore();

        // Percentage pill corner tag
        const tagText = `${z.pct}%`;
        ctx.save();
        ctx.font = `800 ${Math.round(12 * scale)}px Manrope, Arial, sans-serif`;
        const tw = ctx.measureText(tagText).width + 12 * scale;
        const th = 19 * scale;
        const tx = Math.min(w - tw - 4 * scale, rx + rw - tw);
        const ty = Math.max(4 * scale, ry - th - 3 * scale);
        roundRect(ctx, tx, ty, tw, th, 6 * scale);
        ctx.fillStyle = strokeColor;
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(tagText, tx + tw / 2, ty + th / 2 + 0.5 * scale);
        ctx.restore();
      }
    }

    // 2. Realistic WB / Ozon Mobile UI Badges
    if (opts.badges) {
      const defs = MARKETPLACE_ZONES[mp];
      for (const z of defs) {
        const rx = z.x * w;
        const ry = z.y * h;
        const rw = z.w * w;
        const rh = z.h * h;

        ctx.save();
        if (z.id === 'promo') {
          const grad = ctx.createLinearGradient(rx, ry, rx + rw, ry);
          if (isWB) {
            grad.addColorStop(0, '#cb11ab');
            grad.addColorStop(1, '#7c18c9');
          } else {
            grad.addColorStop(0, '#f91155');
            grad.addColorStop(1, '#ff4d6d');
          }
          roundRect(ctx, rx, ry, rw, rh, 9 * scale);
          ctx.fillStyle = grad;
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.font = `800 ${Math.round(13 * scale)}px Manrope, Arial, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(isWB ? TEXT.badges.wbPromo : TEXT.badges.ozonPromo, rx + rw / 2, ry + rh / 2 + 0.5 * scale);
        } else if (z.id === 'favorite') {
          const cx = rx + rw / 2;
          const cy = ry + rh / 2;
          const rad = Math.min(rw, rh) * 0.42;
          ctx.beginPath();
          ctx.arc(cx, cy, rad, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(0,0,0,0.08)';
          ctx.lineWidth = 1.2 * scale;
          ctx.stroke();
          // Heart icon
          ctx.fillStyle = isWB ? '#cb11ab' : '#f91155';
          ctx.font = `700 ${Math.round(rad * 1.15)}px Arial, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('♥', cx, cy + 1 * scale);
        } else if (z.id === 'discount') {
          roundRect(ctx, rx, ry, rw, rh, 9 * scale);
          ctx.fillStyle = isWB ? '#cb11ab' : '#f91155';
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.font = `800 ${Math.round(15 * scale)}px Manrope, Arial, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('-45%', rx + rw / 2, ry + rh / 2 + 0.5 * scale);
        } else if (z.id === 'rating') {
          roundRect(ctx, rx, ry, rw, rh, 9 * scale);
          ctx.fillStyle = 'rgba(24, 28, 32, 0.84)';
          ctx.fill();
          ctx.fillStyle = '#ffc107';
          ctx.font = `800 ${Math.round(13 * scale)}px Manrope, Arial, sans-serif`;
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillText('★', rx + 10 * scale, ry + rh / 2 + 0.5 * scale);
          ctx.fillStyle = '#ffffff';
          ctx.fillText(TEXT.badges.rating, rx + 26 * scale, ry + rh / 2 + 0.5 * scale);
        } else if (z.id === 'pricebar') {
          roundRect(ctx, rx, ry, rw, rh, 10 * scale);
          ctx.fillStyle = isWB ? 'rgba(167, 58, 253, 0.92)' : 'rgba(16, 164, 75, 0.93)';
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.font = `800 ${Math.round(13.5 * scale)}px Manrope, Arial, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(isWB ? TEXT.badges.wbPrice : TEXT.badges.ozonPrice, rx + rw / 2, ry + rh / 2 + 0.5 * scale);
        }
        ctx.restore();
      }
    }
  }

  function drawHotspotMarkers(ctx, w, h, analysis) {
    const scale = Math.min(w, h) / 480;
    // Focal centroid crosshair
    const fx = analysis.focalPoint.x * w;
    const fy = analysis.focalPoint.y * h;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.92)';
    ctx.lineWidth = 2 * scale;
    ctx.beginPath();
    ctx.arc(fx, fy, 16 * scale, 0, Math.PI * 2);
    ctx.moveTo(fx - 24 * scale, fy);
    ctx.lineTo(fx - 8 * scale, fy);
    ctx.moveTo(fx + 8 * scale, fy);
    ctx.lineTo(fx + 24 * scale, fy);
    ctx.moveTo(fx, fy - 24 * scale);
    ctx.lineTo(fx, fy - 8 * scale);
    ctx.moveTo(fx, fy + 8 * scale);
    ctx.lineTo(fx, fy + 24 * scale);
    ctx.stroke();

    // Top-3 numbered fixation rings
    analysis.hotspots.forEach((pt, idx) => {
      const px = pt.x * w;
      const py = pt.y * h;
      const r = (14 - idx * 1.5) * scale;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(20, 32, 29, 0.85)';
      ctx.fill();
      ctx.strokeStyle = '#fff378';
      ctx.lineWidth = 2.2 * scale;
      ctx.stroke();

      ctx.fillStyle = '#fff378';
      ctx.font = `800 ${Math.round(12 * scale)}px Manrope, Arial, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`#${idx + 1}`, px, py + 0.5 * scale);
    });
    ctx.restore();
  }

  // Render active stage mode
  function renderStage() {
    if (!state.img) return;

    const isFeed = state.mode === 'feed';
    canvasFrame.hidden = isFeed;
    feedStage.hidden = !isFeed;

    Object.entries(ctrlPanels).forEach(([key, el]) => {
      el.hidden = key !== state.mode;
    });

    const natW = state.img.naturalWidth || state.img.width;
    const natH = state.img.naturalHeight || state.img.height;
    stageMeta.textContent = `${natW}x${natH} · ${formatAspect(natW, natH)}`;

    if (isFeed) {
      renderFeedBattle();
      return;
    }

    // Fit stage canvas cleanly (up to 720px internal resolution for sharp retina display)
    const maxStage = 720;
    const sc = Math.min(1, maxStage / Math.max(natW, natH));
    const cw = Math.round(natW * sc);
    const ch = Math.round(natH * sc);
    if (stageCanvas.width !== cw || stageCanvas.height !== ch) {
      stageCanvas.width = cw;
      stageCanvas.height = ch;
    }

    stageCanvas.classList.toggle('thumb-mode', state.mode === 'squint' && state.squintThumb);
    stageCtx.clearRect(0, 0, cw, ch);
    stageCtx.save();

    if (state.mode === 'squint') {
      const blurScaled = state.squintBlur * (cw / 340);
      const filters = [];
      if (blurScaled > 0.05) filters.push(`blur(${blurScaled.toFixed(1)}px)`);
      if (state.squintMono) filters.push('grayscale(100%)');
      if (typeof stageCtx.filter === 'string') {
        stageCanvas.style.filter = '';
        stageCtx.filter = filters.length ? filters.join(' ') : 'none';
        const pad = Math.ceil(blurScaled * 1.6);
        stageCtx.drawImage(state.img, -pad, -pad, cw + pad * 2, ch + pad * 2);
      } else {
        stageCtx.drawImage(state.img, 0, 0, cw, ch);
        const cssFilters = [];
        if (state.squintBlur > 0.05) cssFilters.push(`blur(${state.squintBlur.toFixed(1)}px)`);
        if (state.squintMono) cssFilters.push('grayscale(100%)');
        stageCanvas.style.filter = cssFilters.length ? cssFilters.join(' ') : '';
      }
      stageCtx.restore();
      stageBadge.className = 'stage-pill';
      stageBadge.textContent = TEXT.stageBadge.squint(state.squintBlur, state.squintMono);
      return;
    }

    stageCanvas.style.filter = '';
    // Draw base image crisply for Saliency & Safe Zones
    stageCtx.drawImage(state.img, 0, 0, cw, ch);
    stageCtx.restore();

    if (state.mode === 'saliency') {
      if (state.analysis && !state.tainted) {
        stageCtx.save();
        stageCtx.globalAlpha = state.heatmapOpacity;
        stageCtx.imageSmoothingEnabled = true;
        stageCtx.drawImage(state.analysis.heatCanvas, 0, 0, cw, ch);
        stageCtx.restore();

        if (state.showHotspots) {
          drawHotspotMarkers(stageCtx, cw, ch, state.analysis);
        }
        stageBadge.className = 'stage-pill ok';
        stageBadge.textContent = TEXT.stageBadge.saliency(state.analysis.hotspots.length);
      } else {
        stageBadge.className = 'stage-pill alert';
        stageBadge.textContent = TEXT.verdicts.tainted[0];
      }
    } else if (state.mode === 'safezone') {
      const mpData = state.analysis ? state.analysis.collisionsByMp[state.marketplace] : null;
      drawSafeZoneOverlay(stageCtx, cw, ch, state.marketplace, mpData, {
        badges: state.showBadges,
        collisions: state.showCollisions && Boolean(mpData)
      });

      if (mpData) {
        stageBadge.className = mpData.critCount > 0 ? 'stage-pill alert' : 'stage-pill ok';
        stageBadge.textContent = TEXT.stageBadge.safezone(mpData.critCount, mpData.warnCount);
      } else {
        stageBadge.className = 'stage-pill';
        stageBadge.textContent = TEXT.mpName[state.marketplace];
      }
    }
  }

  function renderFeedBattle() {
    const mp = state.marketplace;
    feedPhone.dataset.mp = mp;
    feedBrandTag.textContent = mp === 'wb' ? 'WB' : 'OZON';
    feedSearchText.textContent = TEXT.feed.searchBySample[state.sampleKey] || TEXT.feed.searchBySample.default;

    const comps = buildCompetitorCards();
    const items = comps.map((c) => ({ ...c, isUser: false }));
    const userItem = {
      isUser: true,
      brand: 'BRAND',
      title: state.label || TEXT.feed.myTitle,
      price: '1 290 ₽',
      old: '2 350 ₽',
      disc: '-45%',
      rating: '4.9',
      reviews: '1 420',
      dataUrl: state.imgSrc
    };

    const slot = clamp(state.userFeedSlot, 0, items.length);
    items.splice(slot, 0, userItem);

    feedGrid.innerHTML = '';
    const ctaText = TEXT.feed.btnLabel[mp];

    for (const item of items) {
      const card = document.createElement('article');
      card.className = 'feed-item' + (item.isUser ? ' is-user' : '') + (item.isUser && state.highlightMyCard ? ' highlight' : '');

      const flagHtml = item.isUser && state.highlightMyCard
        ? `<span class="feed-user-flag">${TEXT.feed.myFlag}</span>`
        : '';

      card.innerHTML = `
        ${flagHtml}
        <div class="feed-thumb">
          <img src="${item.dataUrl}" alt="">
          <span class="feed-heart" aria-hidden="true">♡</span>
          <span class="feed-disc">${item.disc}</span>
        </div>
        <div class="feed-info">
          <div class="feed-price-row">
            <span class="feed-price">${item.price}</span>
            <span class="feed-old">${item.old}</span>
          </div>
          <div class="feed-title">${escapeHtml(item.title)}</div>
          <div class="feed-rating"><b>★</b> ${item.rating} · ${item.reviews}</div>
          <div class="feed-cta">${ctaText}</div>
        </div>
      `;
      feedGrid.appendChild(card);
    }

    const stand = state.analysis ? state.analysis.feedStandout : '--';
    feedStandoutBadge.textContent = TEXT.feed.standout(stand);
    stageBadge.className = 'stage-pill ok';
    stageBadge.textContent = TEXT.stageBadge.feed(TEXT.mpName[mp], stand);
  }

  function scoreColor(val) {
    if (val >= 78) return '#245a47';
    if (val >= 58) return '#d98218';
    return '#d62f2f';
  }

  function renderAuditPanel() {
    const scores = getActiveScores();
    const a = state.analysis;

    if (!scores || !a) {
      totalScoreVal.textContent = '--';
      scoreRingProgress.style.strokeDashoffset = String(RING_CIRCUMFERENCE);
      scoreVerdict.textContent = TEXT.verdicts.tainted[0];
      scoreSummary.textContent = TEXT.verdicts.tainted[1];
      zonePills.innerHTML = '';
      checklistList.innerHTML = '';
      ['subSafe', 'subFocal', 'subClutter', 'subHierarchy'].forEach((k) => {
        $(`${k}Val`).textContent = '--';
        $(`${k}Bar`).style.width = '0%';
      });
      return;
    }

    // Hero Score Gauge
    totalScoreVal.textContent = String(scores.total);
    const offset = RING_CIRCUMFERENCE * (1 - scores.total / 100);
    scoreRingProgress.style.strokeDashoffset = offset.toFixed(2);
    scoreRingProgress.style.stroke = scoreColor(scores.total);

    const tier = scores.total >= 78 ? TEXT.verdicts.high : (scores.total >= 58 ? TEXT.verdicts.mid : TEXT.verdicts.low);
    scoreVerdict.textContent = tier[0];
    scoreSummary.textContent = tier[1];

    // 4 Sub-Score Bars
    const rows = [
      { key: 'subSafe', val: scores.safe, note: TEXT.subNotes.safe(scores.mpData.worst.pct, scores.mpData.worst.name) },
      { key: 'subFocal', val: scores.focal, note: TEXT.subNotes.focal(a.lumSpan, a.centerRatio) },
      { key: 'subClutter', val: scores.clutter, note: TEXT.subNotes.clutter(a.edgePct, a.busyCells) },
      { key: 'subHierarchy', val: scores.hierarchy, note: TEXT.subNotes.hierarchy(a.squintSpan, a.aspectOk) }
    ];

    for (const r of rows) {
      const valEl = $(`${r.key}Val`);
      const barEl = $(`${r.key}Bar`);
      const noteEl = $(`${r.key}Note`);
      valEl.textContent = `${r.val}/100`;
      valEl.style.color = scoreColor(r.val);
      barEl.style.width = `${r.val}%`;
      barEl.style.background = scoreColor(r.val);
      noteEl.textContent = r.note;
    }

    // Safe-zone per-badge collision pills
    zonePills.innerHTML = '';
    for (const z of scores.mpData.zones) {
      const pill = document.createElement('span');
      pill.className = `zone-pill ${z.severity}`;
      pill.innerHTML = `<i class="dot"></i>${z.name}: <b>${z.pct}%</b>`;
      zonePills.appendChild(pill);
    }

    // Actionable Fix Checklist
    const items = buildChecklist();
    checklistList.innerHTML = '';
    for (const item of items) {
      const li = document.createElement('li');
      li.className = `check-item ${item.sev}`;
      li.innerHTML = `<i class="sev-dot"></i><div><strong>${item.title}</strong><span>${item.desc}</span></div>`;
      checklistList.appendChild(li);
    }
  }

  // Generate clean synthetic 900x1200 product card on Canvas (for offline file:// fallback)
  function generateSyntheticCard() {
    const cv = document.createElement('canvas');
    cv.width = 900;
    cv.height = 1200;
    const g = cv.getContext('2d');

    const bg = g.createLinearGradient(0, 0, 900, 1200);
    bg.addColorStop(0, '#f3efe6');
    bg.addColorStop(1, '#dfd6c4');
    g.fillStyle = bg;
    g.fillRect(0, 0, 900, 1200);

    // Subtle soft studio arch
    g.fillStyle = '#fcfaf4';
    g.beginPath();
    g.arc(450, 620, 320, 0, Math.PI * 2);
    g.fill();

    // Product bottle
    g.save();
    g.shadowColor = 'rgba(28, 36, 30, 0.24)';
    g.shadowBlur = 45;
    g.shadowOffsetY = 24;
    g.fillStyle = '#245a47';
    roundRect(g, 315, 420, 270, 520, 48);
    g.fill();
    g.fillStyle = '#1b2622';
    roundRect(g, 375, 310, 150, 110, 22);
    g.fill();
    g.restore();

    // Label on bottle
    g.fillStyle = '#faf8f2';
    roundRect(g, 345, 540, 210, 260, 18);
    g.fill();
    g.fillStyle = '#1d2723';
    g.font = '800 34px Manrope, Arial, sans-serif';
    g.textAlign = 'center';
    g.fillText('VITAMIN C', 450, 620);
    g.fillStyle = '#245a47';
    g.font = '800 58px Manrope, Arial, sans-serif';
    g.fillText('15%', 450, 692);
    g.fillStyle = '#545e59';
    g.font = '600 22px Manrope, Arial, sans-serif';
    g.fillText('SERUM · 30 ML', 450, 745);

    // Top-left headline (slightly overlapping promo zone on purpose for realistic testing)
    g.textAlign = 'left';
    g.fillStyle = '#1d2723';
    g.font = '800 62px Manrope, Arial, sans-serif';
    g.fillText('СИЯНИЕ КОЖИ', 56, 155);
    g.fillStyle = '#245a47';
    g.font = '700 32px Manrope, Arial, sans-serif';
    g.fillText('Сыворотка с антиоксидантами', 58, 206);

    // Bottom-left feature badge (near discount zone)
    g.fillStyle = '#1d2723';
    roundRect(g, 48, 940, 260, 76, 20);
    g.fill();
    g.fillStyle = '#ffffff';
    g.font = '700 28px Manrope, Arial, sans-serif';
    g.fillText('SPF + УВЛАЖНЕНИЕ', 70, 988);

    const dataUrl = cv.toDataURL('image/png');
    state.sampleKey = 'synthetic';
    sampleButtons.forEach((b) => b.classList.remove('active'));
    loadFromDataUrl(dataUrl, TEXT.syntheticLabel);
  }

  function setStatus(msg, isWarn = false, withSyntheticBtn = false) {
    fileStatus.className = 'file-status' + (isWarn ? ' warn' : '');
    fileStatus.innerHTML = '';
    const span = document.createElement('span');
    span.textContent = msg;
    fileStatus.appendChild(span);

    if (withSyntheticBtn) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mini-action-btn';
      btn.id = 'genSyntheticBtn';
      btn.textContent = TEXT.genSynthetic;
      btn.addEventListener('click', generateSyntheticCard);
      fileStatus.appendChild(btn);
    }
  }

  function finalizeLoadedImage(img, src, label) {
    state.img = img;
    state.imgSrc = src;
    state.label = label;
    state.tainted = false;
    reportStatus.textContent = '';

    try {
      state.analysis = analyzeImage(img);
      setStatus(`${label} · ${state.analysis.natW}x${state.analysis.natH} px (${state.analysis.aspectStr})`);
    } catch (err) {
      state.tainted = true;
      state.analysis = null;
      setStatus(TEXT.taintedNotice, true, true);
    }

    renderAuditPanel();
    renderStage();
  }

  function loadFromDataUrl(dataUrl, label) {
    const img = new Image();
    img.onload = () => finalizeLoadedImage(img, dataUrl, label);
    img.onerror = () => setStatus('Failed to decode image.', true);
    img.src = dataUrl;
  }

  async function loadSample(url, label) {
    state.sampleKey = url;
    stageMeta.textContent = TEXT.loading;
    stageBadge.textContent = TEXT.analyzing;

    // On HTTP/HTTPS, fetch -> dataURL guarantees untainted canvas & crisp Feed Battle
    if (location.protocol === 'http:' || location.protocol === 'https:') {
      try {
        const res = await fetch(url);
        if (res.ok) {
          const blob = await res.blob();
          const dataUrl = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });
          loadFromDataUrl(dataUrl, label);
          return;
        }
      } catch {
        // Fallback to direct image load below
      }
    }

    // Fallback for file:// or offline static load (never set crossOrigin on relative file://)
    const img = new Image();
    img.onload = () => finalizeLoadedImage(img, url, label);
    img.onerror = () => setStatus(`Could not load ${url}`, true, true);
    img.src = url;
  }

  function handleUploadedFile(file) {
    if (!file || !file.type.startsWith('image/')) return;
    sampleButtons.forEach((b) => b.classList.remove('active'));
    state.sampleKey = 'upload';
    const reader = new FileReader();
    reader.onload = () => loadFromDataUrl(reader.result, file.name);
    reader.readAsDataURL(file);
  }

  // Word-wrap helper for PNG Audit Report Canvas
  function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 3) {
    const words = text.split(' ');
    let line = '';
    let lineCount = 0;
    let curY = y;

    for (let i = 0; i < words.length; i++) {
      const test = line ? `${line} ${words[i]}` : words[i];
      if (ctx.measureText(test).width > maxWidth && line) {
        lineCount++;
        if (lineCount >= maxLines) {
          ctx.fillText(line + '...', x, curY);
          return curY + lineHeight;
        }
        ctx.fillText(line, x, curY);
        line = words[i];
        curY += lineHeight;
      } else {
        line = test;
      }
    }
    if (line) {
      ctx.fillText(line, x, curY);
      curY += lineHeight;
    }
    return curY;
  }

  // 1-Click Composite PNG Audit Report Generator
  function downloadAuditReport() {
    if (!state.img || !state.analysis || state.tainted) {
      reportStatus.textContent = TEXT.report.taintedErr;
      return;
    }

    const a = state.analysis;
    const scores = getActiveScores();
    const mp = state.marketplace;
    const mpLabel = TEXT.mpName[mp];
    const items = buildChecklist();

    const W = 1600;
    const H = 1040;
    const cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const g = cv.getContext('2d');

    // Editorial Ivory Background
    g.fillStyle = '#fdfdfa';
    g.fillRect(0, 0, W, H);

    // Top Brand Header Bar
    g.fillStyle = '#f6f5f0';
    g.fillRect(0, 0, W, 94);
    g.strokeStyle = '#dcded7';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(0, 94);
    g.lineTo(W, 94);
    g.stroke();

    // Brand circle mark
    g.fillStyle = '#245a47';
    g.beginPath();
    g.arc(62, 47, 22, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#ffffff';
    g.font = 'italic 20px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(IS_EN ? 'RK' : 'РХ', 61, 48);

    g.textAlign = 'left';
    g.fillStyle = '#1d2723';
    g.font = '800 25px Manrope, Arial, sans-serif';
    g.fillText(TEXT.report.title, 100, 42);

    g.fillStyle = '#545e59';
    g.font = '600 15px Manrope, Arial, sans-serif';
    const dateStr = new Date().toLocaleDateString(IS_EN ? 'en-US' : 'ru-RU');
    g.fillText(`${mpLabel} · ${state.label} · ${a.natW}x${a.natH} (${a.aspectStr}) · ${dateStr}`, 100, 68);

    // 3 Visual Panels Row
    const panelY = 122;
    const panelW = 474;
    const panelH = 490;
    const panelGap = 35;
    const startX = 54;

    const drawPanelFrame = (idx, title, drawContent) => {
      const px = startX + idx * (panelW + panelGap);
      roundRect(g, px, panelY, panelW, panelH, 18);
      g.fillStyle = '#f6f5f0';
      g.fill();
      g.strokeStyle = '#dcded7';
      g.lineWidth = 1.5;
      g.stroke();

      g.fillStyle = '#1d2723';
      g.font = '700 16px Manrope, Arial, sans-serif';
      g.textAlign = 'left';
      g.textBaseline = 'top';
      g.fillText(title, px + 18, panelY + 16);

      // Fit image inside panel box preserving aspect ratio
      const boxX = px + 18;
      const boxY = panelY + 48;
      const boxW = panelW - 36;
      const boxH = panelH - 66;
      const fit = Math.min(boxW / a.natW, boxH / a.natH);
      const dw = Math.round(a.natW * fit);
      const dh = Math.round(a.natH * fit);
      const dx = boxX + Math.round((boxW - dw) / 2);
      const dy = boxY + Math.round((boxH - dh) / 2);

      g.save();
      roundRect(g, dx, dy, dw, dh, 12);
      g.clip();
      drawContent(dx, dy, dw, dh);
      g.restore();

      g.strokeStyle = 'rgba(29,39,35,0.12)';
      g.lineWidth = 1;
      roundRect(g, dx, dy, dw, dh, 12);
      g.stroke();
    };

    // Panel 1: Original
    drawPanelFrame(0, TEXT.report.panelOrig, (dx, dy, dw, dh) => {
      g.drawImage(state.img, dx, dy, dw, dh);
    });

    // Panel 2: Saliency Heatmap + Hotspots
    drawPanelFrame(1, TEXT.report.panelHeat, (dx, dy, dw, dh) => {
      g.drawImage(state.img, dx, dy, dw, dh);
      g.save();
      g.globalAlpha = Math.max(0.55, state.heatmapOpacity);
      g.drawImage(a.heatCanvas, dx, dy, dw, dh);
      g.restore();
      g.save();
      g.translate(dx, dy);
      drawHotspotMarkers(g, dw, dh, a);
      g.restore();
    });

    // Panel 3: Safe Zones + Collisions
    drawPanelFrame(2, TEXT.report.panelSafe(mpLabel), (dx, dy, dw, dh) => {
      g.drawImage(state.img, dx, dy, dw, dh);
      g.save();
      g.translate(dx, dy);
      drawSafeZoneOverlay(g, dw, dh, mp, scores.mpData, { badges: true, collisions: true });
      g.restore();
    });

    // Bottom Section: Score Summary (Left) + Actionable Checklist (Right)
    const botY = 640;
    const botH = 345;

    // Left Card: Overall Score + 4 Metric Bars
    const leftW = 630;
    roundRect(g, startX, botY, leftW, botH, 20);
    g.fillStyle = '#f6f5f0';
    g.fill();
    g.strokeStyle = '#dcded7';
    g.lineWidth = 1.5;
    g.stroke();

    // Circular score gauge
    const cx = startX + 86;
    const cy = botY + 90;
    const rad = 52;
    g.beginPath();
    g.arc(cx, cy, rad, 0, Math.PI * 2);
    g.strokeStyle = '#dcded7';
    g.lineWidth = 11;
    g.stroke();

    g.beginPath();
    g.arc(cx, cy, rad, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2) * (scores.total / 100));
    g.strokeStyle = scoreColor(scores.total);
    g.lineWidth = 11;
    g.lineCap = 'round';
    g.stroke();

    g.fillStyle = '#1d2723';
    g.font = '800 34px Manrope, Arial, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(String(scores.total), cx, cy - 4);
    g.fillStyle = '#545e59';
    g.font = '700 13px Manrope, Arial, sans-serif';
    g.fillText('/ 100', cx, cy + 20);

    // Verdict copy
    const tier = scores.total >= 78 ? TEXT.verdicts.high : (scores.total >= 58 ? TEXT.verdicts.mid : TEXT.verdicts.low);
    g.textAlign = 'left';
    g.textBaseline = 'top';
    g.fillStyle = '#245a47';
    g.font = '700 13px Manrope, Arial, sans-serif';
    g.fillText(TEXT.report.scoreLabel.toUpperCase(), startX + 162, botY + 38);

    g.fillStyle = '#1d2723';
    g.font = '800 22px Manrope, Arial, sans-serif';
    g.fillText(tier[0], startX + 162, botY + 58);

    g.fillStyle = '#545e59';
    g.font = '500 14px Manrope, Arial, sans-serif';
    drawWrappedText(g, tier[1], startX + 162, botY + 90, 440, 20, 2);

    // 4 Sub-score bars
    const subVals = [scores.safe, scores.focal, scores.clutter, scores.hierarchy];
    const barX = startX + 28;
    const barW = leftW - 56;
    for (let i = 0; i < 4; i++) {
      const y = botY + 168 + i * 38;
      g.fillStyle = '#1d2723';
      g.font = '700 14px Manrope, Arial, sans-serif';
      g.textAlign = 'left';
      g.fillText(TEXT.report.subLabels[i], barX, y);

      g.fillStyle = scoreColor(subVals[i]);
      g.font = '800 14px Manrope, Arial, sans-serif';
      g.textAlign = 'right';
      g.fillText(`${subVals[i]}/100`, barX + barW, y);

      roundRect(g, barX, y + 20, barW, 8, 4);
      g.fillStyle = '#dcded7';
      g.fill();
      roundRect(g, barX, y + 20, Math.max(8, barW * (subVals[i] / 100)), 8, 4);
      g.fillStyle = scoreColor(subVals[i]);
      g.fill();
    }

    g.textAlign = 'left';
    g.fillStyle = '#245a47';
    g.font = '700 13px Manrope, Arial, sans-serif';
    g.fillText(TEXT.report.standoutLine(a.feedStandout), barX, botY + 318);

    // Right Card: Actionable Fix Checklist
    const rightX = startX + leftW + 30;
    const rightW = W - startX - rightX;
    roundRect(g, rightX, botY, rightW, botH, 20);
    g.fillStyle = '#f6f5f0';
    g.fill();
    g.strokeStyle = '#dcded7';
    g.lineWidth = 1.5;
    g.stroke();

    g.fillStyle = '#1d2723';
    g.font = '800 20px Manrope, Arial, sans-serif';
    g.fillText(TEXT.report.checklistTitle, rightX + 26, botY + 24);

    let cyItem = botY + 62;
    for (const item of items.slice(0, 4)) {
      const dotColor = item.sev === 'crit' ? '#d62f2f' : (item.sev === 'warn' ? '#d98218' : '#26825b');
      g.fillStyle = dotColor;
      g.beginPath();
      g.arc(rightX + 34, cyItem + 9, 5.5, 0, Math.PI * 2);
      g.fill();

      g.fillStyle = '#1d2723';
      g.font = '700 15px Manrope, Arial, sans-serif';
      g.fillText(item.title, rightX + 50, cyItem, rightW - 76);

      g.fillStyle = '#545e59';
      g.font = '500 13.5px Manrope, Arial, sans-serif';
      const nextY = drawWrappedText(g, item.desc, rightX + 50, cyItem + 21, rightW - 76, 18, 2);
      cyItem = Math.max(cyItem + 64, nextY + 10);
      if (cyItem > botY + botH - 36) break;
    }

    // Footer bar
    g.fillStyle = '#545e59';
    g.font = '600 13px Manrope, Arial, sans-serif';
    g.textAlign = 'center';
    g.fillText(TEXT.report.footer, W / 2, H - 22);

    const filename = `card-xray-audit-${mp}.png`;
    if (cv.toBlob) {
      cv.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        reportStatus.textContent = TEXT.report.downloaded(filename);
      }, 'image/png');
    } else {
      const link = document.createElement('a');
      link.href = cv.toDataURL('image/png');
      link.download = filename;
      link.click();
      reportStatus.textContent = TEXT.report.downloaded(filename);
    }
  }

  // Event Bindings
  dropZone.addEventListener('click', () => fileInput.click());
  dropZone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      fileInput.click();
    }
  });

  fileInput.addEventListener('change', () => {
    if (fileInput.files && fileInput.files[0]) {
      handleUploadedFile(fileInput.files[0]);
      fileInput.value = '';
    }
  });

  ['dragenter', 'dragover'].forEach((ev) => {
    dropZone.addEventListener(ev, (e) => {
      e.preventDefault();
      dropZone.classList.add('drag-over');
    });
  });

  ['dragleave', 'drop'].forEach((ev) => {
    dropZone.addEventListener(ev, (e) => {
      e.preventDefault();
      dropZone.classList.remove('drag-over');
    });
  });

  dropZone.addEventListener('drop', (e) => {
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) handleUploadedFile(file);
  });

  // Also allow pasting screenshots directly with Ctrl+V
  document.addEventListener('paste', (e) => {
    const items = e.clipboardData && e.clipboardData.items;
    if (!items) return;
    for (const it of items) {
      if (it.type && it.type.startsWith('image/')) {
        const file = it.getAsFile();
        if (file) {
          handleUploadedFile(file);
          break;
        }
      }
    }
  });

  // Built-in Sample Switcher
  sampleButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      sampleButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      loadSample(btn.dataset.sample, btn.dataset.label || btn.textContent.trim());
    });
  });

  // Marketplace Switcher (WB / Ozon)
  mpButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mp = btn.dataset.mp;
      if (state.marketplace === mp) return;
      state.marketplace = mp;
      mpButtons.forEach((b) => {
        const active = b.dataset.mp === mp;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      renderAuditPanel();
      renderStage();
    });
  });

  // Mode Tabs
  modeTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const mode = tab.dataset.mode;
      if (state.mode === mode) return;
      state.mode = mode;
      modeTabs.forEach((t) => t.setAttribute('aria-selected', String(t.dataset.mode === mode)));
      renderStage();
    });
  });

  // Saliency Controls
  heatmapOpacityInput.addEventListener('input', () => {
    const val = Number(heatmapOpacityInput.value);
    state.heatmapOpacity = val / 100;
    heatmapOpacityVal.textContent = `${val}%`;
    renderStage();
  });

  showHotspotsInput.addEventListener('change', () => {
    state.showHotspots = showHotspotsInput.checked;
    renderStage();
  });

  // Safe Zone Controls
  showBadgesInput.addEventListener('change', () => {
    state.showBadges = showBadgesInput.checked;
    renderStage();
  });

  showCollisionsInput.addEventListener('change', () => {
    state.showCollisions = showCollisionsInput.checked;
    renderStage();
  });

  // Squint Test Controls
  function syncSquintPresets() {
    squintPresets.forEach((btn) => {
      const b = Number(btn.dataset.blur);
      btn.classList.toggle('active', Math.abs(b - state.squintBlur) < 0.01);
    });
  }

  squintBlurInput.addEventListener('input', () => {
    state.squintBlur = Number(squintBlurInput.value);
    squintBlurVal.textContent = `${state.squintBlur.toFixed(1)} px`;
    syncSquintPresets();
    renderStage();
  });

  squintPresets.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.squintBlur = Number(btn.dataset.blur);
      squintBlurInput.value = String(state.squintBlur);
      squintBlurVal.textContent = `${state.squintBlur.toFixed(1)} px`;
      syncSquintPresets();
      renderStage();
    });
  });

  squintMonoInput.addEventListener('change', () => {
    state.squintMono = squintMonoInput.checked;
    renderStage();
  });

  squintThumbInput.addEventListener('change', () => {
    state.squintThumb = squintThumbInput.checked;
    renderStage();
  });

  // Feed Battle Controls
  shuffleFeedBtn.addEventListener('click', () => {
    let next = state.userFeedSlot;
    while (next === state.userFeedSlot) {
      next = Math.floor(Math.random() * 6);
    }
    state.userFeedSlot = next;
    renderStage();
  });

  highlightMyCardInput.addEventListener('change', () => {
    state.highlightMyCard = highlightMyCardInput.checked;
    renderStage();
  });

  // 1-Click PNG Audit Report Export
  downloadReportBtn.addEventListener('click', downloadAuditReport);

  // Initial Load: Default to real sample img/wb_serum_vitc_2k.png
  const firstSample = sampleButtons[0];
  if (firstSample) {
    loadSample(firstSample.dataset.sample, firstSample.dataset.label || firstSample.textContent.trim());
  }
})();
