// Семь игр Невидимии: подсказки видимы, ошибки не отнимают прогресс, таймеров поражения нет.
'use strict';
(function () {
  const TAU = Math.PI * 2, ell = Art.ell;
  const GLOW = ['#b8fff0', '#7ee8ff', '#ff9ad5', '#fff3a0', '#b07cff', '#41d982'];
  function foot(ctx, x, y, s, color, flip) {
    ctx.save(); ctx.translate(x, y); ctx.scale(flip ? -s : s, s); ctx.rotate(-0.22);
    ell(ctx, 0, 8, 13, 22, color || '#b8fff0'); for (let i = 0; i < 3; i++) ell(ctx, -10 + i * 10, -15 - (i % 2) * 4, 5, 7, color || '#b8fff0'); ctx.restore();
  }
  function shape(ctx, kind, x, y, s, color, shadow) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const fill = shadow ? '#273451' : color;
    if (kind === 'star') Art.roundStar(ctx, 0, 0, 44, fill, shadow ? '#8296b8' : '#ffffff');
    else if (kind === 'heart') { Art.heart(ctx, 0, 9, 100, fill); if (!shadow) Art.heart(ctx, -14, -10, 20, 'rgba(255,255,255,0.6)'); }
    else if (kind === 'moon') { ell(ctx, 0, 0, 42, 42, fill); ell(ctx, 20, -14, 37, 37, shadow ? '#273451' : '#435781'); if (!shadow) { ctx.beginPath(); ctx.arc(0, 0, 42, 0.6, 4.8); ctx.lineWidth = 3; ctx.strokeStyle = '#ffffff'; ctx.stroke(); } }
    else if (kind === 'drop') { ctx.beginPath(); ctx.moveTo(0, -48); ctx.bezierCurveTo(45, -2, 39, 40, 0, 44); ctx.bezierCurveTo(-39, 40, -45, -2, 0, -48); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = shadow ? '#8296b8' : '#ffffff'; ctx.stroke(); }
    else { Art.cloud(ctx, 0, 12, 0.72, fill, fill); }
    ctx.restore();
  }
  function badge(ctx, kind, x, y, r) { shape(ctx, kind, x, y, r / 95, '#fff3a0', false); }

  const TRAIL = [[170,470],[275,365],[395,455],[515,300],[640,420],[760,265],[875,400],[1000,300],[1100,445]];
  MG.game('hidtrail', {
    icon(ctx) { for (let i = 0; i < 3; i++) foot(ctx, -31 + i * 30, 24 - i * 22, 0.52, GLOW[i], i % 2); },
    init() { this.step = 0; this.drag = false; },
    say: 'Невидимый гость оставил светящиеся следы. Коснись первого и веди палец к самому яркому следующему следу. Если отпустишь палец, пройденные следы не исчезнут!',
    down(x, y) { this.drag = true; this.move(x, y); },
    move(x, y) {
      if (!this.drag || this.step >= TRAIL.length) return;
      const p = TRAIL[this.step]; if (Math.hypot(x - p[0], y - p[1]) > 68) return;
      this.step++; this.score = this.step; Sound.chime(0.72 + this.step * 0.06); G.burst(p[0], p[1], { kind: 'star', n: 9, colors: ['#b8fff0','#ff9ad5'], speed: 110 });
      if (this.step === TRAIL.length) this.win('Все следы найдены! Они привели к первой части Невидимии — тёплой светящейся поляне.');
    },
    up() { this.drag = false; },
    render(ctx, t) {
      ctx.save(); ctx.setLineDash([8, 12]); ctx.beginPath(); TRAIL.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(184,255,240,0.32)'; ctx.stroke(); ctx.restore();
      TRAIL.forEach((p, i) => { const past = i < this.step, active = i === this.step; ctx.save(); ctx.globalAlpha = past ? 0.65 : active ? 1 : 0.23; if (active) ell(ctx, p[0], p[1], 51 + Math.sin(t * 5) * 5, 51 + Math.sin(t * 5) * 5, 'rgba(184,255,240,0.18)'); foot(ctx, p[0], p[1], active ? 1.35 : 1, past ? '#fff3a0' : '#b8fff0', i % 2); if (active) UI.text(ctx, i ? 'Сюда' : 'Начни', p[0], p[1] - 64, 20, '#ffffff', 'center', true); ctx.restore(); });
      MG.bar(ctx, this.step / TRAIL.length, 'Следы: ' + this.step + ' / ' + TRAIL.length, '#7ee8ff'); MG.hint(ctx, 'Веди палец к самому яркому следу', 106);
    },
  });

  const SHAPES = ['star', 'heart', 'moon', 'drop', 'cloud'];
  const SHADOW_ORDER = [3, 0, 4, 1, 2];
  MG.game('hidshadow', {
    icon(ctx) { shape(ctx, 'star', -18, -4, 0.62, '#ff9ad5', false); shape(ctx, 'star', 25, 15, 0.62, '#273451', true); },
    init() {
      this.items = SHAPES.map((kind, i) => ({ kind, x: 180 + i * 230, y: 235, hx: 180 + i * 230, hy: 235, target: SHADOW_ORDER.indexOf(i), on: false }));
      this.active = null; this.goal = this.items.length;
    },
    say: 'Невидимые вещи оставили настоящие тени. Перетащи каждую яркую вещь на тень такой же формы. Если отпустишь не там, вещь просто вернётся на место!',
    down(x, y) { this.active = this.items.find(o => !o.on && Math.hypot(x - o.x, y - o.y) < 85) || null; },
    move(x, y) { if (this.active) { this.active.x = x; this.active.y = y; } },
    up(x, y) {
      const o = this.active; this.active = null; if (!o) return;
      const tx = 180 + o.target * 230, ty = 480;
      if (Math.hypot(x - tx, y - ty) < 105) {
        o.on = true; o.x = tx; o.y = ty; this.score++; Sound.magic(); G.burst(tx, ty, { kind: 'star', n: 18, colors: ['#ff9ad5','#b8fff0'], speed: 170 });
        if (this.score === this.goal) this.win('Пять вещей нашли свои тени и стали видимыми! Невидимия проявляет ещё один свой уголок.');
      } else { o.x = o.hx; o.y = o.hy; Sound.boing(); }
    },
    render(ctx, t) {
      for (let i = 0; i < SHAPES.length; i++) { const kind = SHAPES[SHADOW_ORDER[i]], x = 180 + i * 230; shape(ctx, kind, x, 480, 1.15, '', true); UI.text(ctx, 'Тень', x, 565, 19, '#d8f5ff', 'center', false); }
      for (const o of this.items) { ctx.save(); if (o.on) ctx.globalAlpha = 0.92; shape(ctx, o.kind, o.x, o.y, 1.05 + Math.sin(t * 3 + o.hx) * 0.02, GLOW[(o.hx / 230) | 0], false); ctx.restore(); }
      MG.bar(ctx, this.score / this.goal, 'Вещи на своих тенях: ' + this.score + ' / ' + this.goal, '#ff9ad5'); MG.hint(ctx, 'Перетащи вещь на тень такой же формы', 106);
    },
  });

  const RUSTLE_SPOTS = [[185,445],[365,300],[545,480],[735,300],[915,470],[1090,330]];
  const RUSTLE_ORDER = [2, 5, 0, 4, 1, 3];
  MG.game('hidrustle', {
    icon(ctx) { for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-37 + i * 18, 37); ctx.quadraticCurveTo(-50 + i * 22, -12, -30 + i * 15, -38); ctx.lineWidth = 5; ctx.strokeStyle = GLOW[i % GLOW.length]; ctx.stroke(); } },
    init() { this.step = 0; this.found = []; this.goal = RUSTLE_SPOTS.length; },
    say: 'В траве кто-то движется! Найди самый шевелящийся кустик со звуковыми кольцами и коснись его. Неверный кустик ничего не отнимает, а подсказка продолжит шевелиться.',
    down(x, y) {
      const target = RUSTLE_ORDER[this.step], p = RUSTLE_SPOTS[target];
      if (Math.hypot(x - p[0], y - p[1]) < 100) {
        this.found.push(target); this.step++; this.score = this.step; Sound.pop(0.8 + this.step * 0.08); G.burst(p[0], p[1], { kind: 'star', n: 17, colors: ['#b8fff0','#41d982'], speed: 170 });
        if (this.step === this.goal) this.win('Все шесть шорохов найдены! Под травой оказались невидимые цветы — теперь они светятся.');
        else Voice.say('Нашёл! Теперь ищи следующий кустик: он машет листьями и показывает круги.');
      } else { Sound.boing(); Voice.say('Этот кустик спокоен. Ищи тот, что сильнее шевелится и светится!'); }
    },
    render(ctx, t) {
      RUSTLE_SPOTS.forEach((p, i) => {
        const active = i === RUSTLE_ORDER[this.step], found = this.found.includes(i); ctx.save(); ctx.globalAlpha = found ? 0.9 : active ? 1 : 0.45;
        if (active) for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.arc(p[0], p[1] - 20, 42 + j * 20 + Math.sin(t * 4) * 3, Math.PI * 1.15, Math.PI * 1.85); ctx.lineWidth = 4; ctx.strokeStyle = '#b8fff0'; ctx.stroke(); }
        for (let j = 0; j < 7; j++) { const sway = active ? Math.sin(t * 7 + j) * 18 : Math.sin(t * 1.5 + j) * 3; ctx.beginPath(); ctx.moveTo(p[0] - 45 + j * 15, p[1] + 45); ctx.quadraticCurveTo(p[0] - 50 + j * 16 + sway, p[1] - 10, p[0] - 42 + j * 14 + sway, p[1] - 58 - (j % 2) * 18); ctx.lineWidth = 7; ctx.strokeStyle = found ? '#8ce6c5' : active ? '#b8fff0' : '#60769a'; ctx.stroke(); }
        if (found) Art.roundStar(ctx, p[0], p[1] - 78, 22, ['#ff9ad5','#fff3a0','#7ee8ff'][i % 3], '#ffffff'); ctx.restore();
      });
      MG.bar(ctx, this.step / this.goal, 'Шорохи найдены: ' + this.step + ' / ' + this.goal, '#41d982'); MG.hint(ctx, 'Коснись кустика с движущимися звуковыми кольцами', 106);
    },
  });

  function circlePath(cx, cy, r, n) { return Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + i * TAU / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }); }
  function starPath(cx, cy, r, n) { return Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + i * TAU / n, rr = i % 2 ? r * 0.48 : r; return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]; }); }
  const OUTLINES = [
    { kind: 'moon', color: '#fff3a0', pts: circlePath(350, 385, 130, 8) },
    { kind: 'star', color: '#ff9ad5', pts: starPath(640, 385, 140, 10) },
    { kind: 'heart', color: '#b8fff0', pts: [[930,455],[850,385],[845,305],[900,275],[930,320],[960,275],[1015,305],[1010,385]] },
  ];
  MG.game('hidoutline', {
    icon(ctx) { ctx.beginPath(); ctx.arc(0, 0, 39, 0, TAU); ctx.setLineDash([5, 7]); ctx.lineWidth = 5; ctx.strokeStyle = '#fff3a0'; ctx.stroke(); ctx.setLineDash([]); Art.sparkle(ctx, 0, 0, 18, '#ff9ad5'); },
    init() { this.round = 0; this.step = 0; this.drag = false; this.doneShapes = []; this.goal = OUTLINES.length; },
    say: 'Прояви три невидимые вещи по контуру! Коснись первой яркой точки и веди палец к следующей. Все точки видны, а пройденная линия остаётся даже если отпустить палец.',
    down(x, y) { this.drag = true; this.move(x, y); },
    move(x, y) {
      if (!this.drag || this.round >= OUTLINES.length) return;
      const o = OUTLINES[this.round], p = o.pts[this.step]; if (Math.hypot(x - p[0], y - p[1]) > 72) return;
      this.step++; Sound.chime(0.75 + this.step * 0.04); G.burst(p[0], p[1], { kind: 'star', n: 7, colors: [o.color,'#ffffff'], speed: 100 });
      if (this.step === o.pts.length) {
        this.doneShapes.push(this.round); this.round++; this.score = this.round; this.step = 0; this.drag = false; Sound.magic();
        if (this.round === OUTLINES.length) this.win('Луна, звезда и сердце получили свои контуры! Ещё три невидимые вещи вернулись в мир.');
        else Voice.say('Контур готов! Теперь прояви следующую вещь — начни с её пульсирующей точки.');
      }
    },
    up() { this.drag = false; },
    render(ctx, t) {
      OUTLINES.forEach((o, ri) => {
        const done = this.doneShapes.includes(ri), active = ri === this.round; ctx.save(); ctx.globalAlpha = done ? 0.82 : active ? 1 : 0.22;
        if (done) shape(ctx, o.kind, o.kind === 'heart' ? 930 : o.kind === 'star' ? 640 : 350, 385, o.kind === 'heart' ? 2.6 : o.kind === 'star' ? 2.8 : 2.8, o.color, false);
        ctx.beginPath(); o.pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.setLineDash([7, 10]); ctx.lineWidth = active ? 6 : 3; ctx.strokeStyle = o.color; ctx.stroke(); ctx.setLineDash([]);
        if (active && this.step) { ctx.beginPath(); for (let i = 0; i < this.step; i++) { const p = o.pts[i]; i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.lineWidth = 10; ctx.strokeStyle = o.color; ctx.stroke(); }
        o.pts.forEach((p, i) => { const past = active && i < this.step, next = active && i === this.step; ell(ctx, p[0], p[1], next ? 17 + Math.sin(t * 5) * 3 : past ? 11 : 7, next ? 17 + Math.sin(t * 5) * 3 : past ? 11 : 7, next ? '#ffffff' : o.color); if (next) UI.text(ctx, this.step ? 'Сюда' : 'Начни', p[0], p[1] - 42, 18, '#ffffff', 'center', true); }); ctx.restore();
      });
      MG.bar(ctx, this.round / this.goal, 'Проявлено контуров: ' + this.round + ' / ' + this.goal, '#ffd23f'); MG.hint(ctx, 'Соедини яркие точки контура по очереди', 106);
    },
  });

  const PRINT_ROUNDS = [
    { kind: 'star', options: ['nahodka','kosmik','luchik'], signs: ['star','moon','drop'], answer: 0 },
    { kind: 'heart', options: ['rul','nahodka','kosmik'], signs: ['drop','heart','moon'], answer: 1 },
    { kind: 'moon', options: ['luchik','rul','nahodka'], signs: ['drop','heart','moon'], answer: 2 },
    { kind: 'drop', options: ['kosmik','nahodka','rul'], signs: ['moon','drop','heart'], answer: 2 },
    { kind: 'star', options: ['rul','nahodka','luchik'], signs: ['heart','star','drop'], answer: 1 },
  ];
  MG.game('hidprints', {
    icon(ctx) { foot(ctx, -10, 3, 0.8, '#ff9a70', false); Art.roundStar(ctx, 22, -20, 13, '#fff3a0', '#ffffff'); },
    init() { this.round = 0; this.lock = false; this.goal = PRINT_ROUNDS.length; },
    say: 'Чьи это отпечатки? Посмотри на знак в центре следа и найди дракона с таким же знаком на животе. Неверный ответ ничего не стирает — можно сразу попробовать ещё раз!',
    down(x, y) {
      if (this.lock) return;
      const r = PRINT_ROUNDS[this.round];
      for (let i = 0; i < 3; i++) if (Math.abs(x - (310 + i * 330)) < 130 && y > 255 && y < 570) {
        if (i !== r.answer) { Sound.boing(); Voice.say('У этого дракона другой знак. Сравни его со знаком на светящемся отпечатке!'); return; }
        this.lock = true; this.score++; Sound.magic(); G.burst(310 + i * 330, 390, { kind: 'star', n: 22, colors: ['#fff3a0','#ff9ad5'], speed: 210 });
        if (this.score === this.goal) { this.win('Пять отпечатков разгаданы! Теперь видно, что Находка приглашал не пугаться, а играть вместе.'); return; }
        Voice.say('Точно! Знаки совпали. Смотрим следующий отпечаток.');
        G.wait(0.9, () => { if (G.scene !== this || this.won) return; this.round++; this.lock = false; }); return;
      }
    },
    render(ctx, t) {
      const r = PRINT_ROUNDS[this.round];
      Art.rr(ctx, 445, 125, 390, 110, 35); ctx.fillStyle = 'rgba(26,35,77,0.72)'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#b8fff0'; ctx.stroke();
      foot(ctx, 550, 182, 0.9, '#b8fff0', false); badge(ctx, r.kind, 715, 180, 60); UI.text(ctx, 'Такой же знак?', 640, 255, 21, '#ffffff', 'center', true);
      r.options.forEach((id, i) => { const x = 310 + i * 330; Art.dragon(ctx, x, 550, 0.57, { kind: id, t: t + i, happy: this.lock && i === r.answer }); Art.ell(ctx, x, 475, 30, 30, 'rgba(30,35,75,0.72)'); badge(ctx, r.signs[i], x, 475, 40); UI.text(ctx, Care.name(id), x, 600, 22, '#ffffff', 'center', true); });
      MG.bar(ctx, this.score / this.goal, 'Разгадано отпечатков: ' + this.score + ' / ' + this.goal, '#ff9a3c'); MG.hint(ctx, 'Сравни знак на следе и на животе дракона', 92);
    },
  });

  const SIGNAL_OBJECTS = [
    { x: 640, y: 220, kind: 'star', color: '#fff3a0' },
    { x: 875, y: 330, kind: 'heart', color: '#ff9ad5' },
    { x: 780, y: 565, kind: 'drop', color: '#7ee8ff' },
    { x: 500, y: 565, kind: 'moon', color: '#fff3a0' },
    { x: 405, y: 330, kind: 'cloud', color: '#b8fff0' },
  ];
  MG.game('hidsignal', {
    icon(ctx) { for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, 0, 13 + i * 14, 0, TAU); ctx.lineWidth = 4; ctx.strokeStyle = GLOW[i]; ctx.stroke(); } },
    init() { this.items = SIGNAL_OBJECTS.map(o => Object.assign({ on: false }, o)); this.holding = false; this.radius = 0; this.goal = this.items.length; },
    say: 'Из пустоты отвечают «тук-тук»! Нажми на центр и держи палец. Звуковой круг будет расти и проявлять невидимые вещи. Отпустишь раньше — найденное останется, а круг можно начать снова.',
    down(x, y) { if (Math.hypot(x - 640, y - 395) < 150) { this.holding = true; this.radius = 0; Sound.chime(0.7); } },
    up() { this.holding = false; this.radius = 0; },
    tick(dt) {
      if (!this.holding) return;
      this.radius += dt * 230;
      for (const o of this.items) if (!o.on) {
        const dist = Math.hypot(o.x - 640, o.y - 395);
        if (Math.abs(this.radius - dist) < 28) {
          o.on = true; this.score++; Sound.chime(0.85 + this.score * 0.1); G.burst(o.x, o.y, { kind: 'star', n: 18, colors: [o.color,'#ffffff'], speed: 160 });
          if (this.score === this.goal) { this.holding = false; this.win('Пять звуковых ответов найдены! Невидимые вещи оказались совсем рядом — они всё это время отвечали на стук.'); return; }
        }
      }
      if (this.radius > 620) this.radius = 0;
    },
    render(ctx, t) {
      for (const o of this.items) { ctx.save(); ctx.globalAlpha = o.on ? 1 : 0.13; shape(ctx, o.kind, o.x, o.y, 0.82, o.color, !o.on); if (o.on) Art.sparkle(ctx, o.x + 40, o.y - 35, 14, '#ffffff'); ctx.restore(); }
      if (this.holding || this.radius) { ctx.beginPath(); ctx.arc(640, 395, this.radius, 0, TAU); ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(184,255,240,0.7)'; ctx.stroke(); ctx.beginPath(); ctx.arc(640, 395, Math.max(0, this.radius - 22), 0, TAU); ctx.lineWidth = 3; ctx.strokeStyle = '#ffffff'; ctx.stroke(); }
      Art.ell(ctx, 640, 395, 82 + Math.sin(t * 4) * 5, 82 + Math.sin(t * 4) * 5, '#40527e'); ctx.lineWidth = 6; ctx.strokeStyle = '#b8fff0'; ctx.stroke(); UI.text(ctx, this.holding ? 'ТУК…' : 'Держи', 640, 395, 28, '#ffffff', 'center', true);
      MG.bar(ctx, this.score / this.goal, 'Звуковые ответы: ' + this.score + ' / ' + this.goal, '#b07cff'); MG.hint(ctx, 'Держи палец — пусть звуковой круг вырастет', 106);
    },
  });

  const PEEK_SPOTS = [
    { x: 245, y: 490, kind: 'bush', label: 'Куст' },
    { x: 640, y: 490, kind: 'rocket', label: 'Ракета' },
    { x: 1035, y: 490, kind: 'cloud', label: 'Облако' },
  ];
  MG.game('hidpeek', {
    icon(ctx) { Art.dragon(ctx, -12, 37, 0.2, { kind: 'kosmik', t: 0, happy: true }); ctx.beginPath(); ctx.arc(0, 0, 45, Math.PI, TAU); ctx.lineWidth = 5; ctx.strokeStyle = '#b8fff0'; ctx.stroke(); },
    init() { this.used = []; this.goal = 3; this.phase = 'drag'; this.kx = 640; this.ky = 360; this.drag = false; this.spot = -1; this.foundT = 0; },
    say: 'Теперь твоя очередь прятать! Перетащи Космика в куст, ракету или облако. Находка найдёт его по звёздным искоркам. Спрячь Космика в трёх разных местах!',
    down(x, y) { if (this.phase === 'drag' && Math.hypot(x - this.kx, y - this.ky + 80) < 150) this.drag = true; },
    move(x, y) { if (this.drag) { this.kx = M.clamp(x, 100, 1180); this.ky = M.clamp(y, 270, 590); } },
    up(x, y) {
      if (!this.drag) return; this.drag = false;
      let best = -1, dist = 999;
      PEEK_SPOTS.forEach((p, i) => { const d = Math.hypot(x - p.x, y - p.y); if (d < 135 && d < dist) { best = i; dist = d; } });
      if (best < 0 || this.used.includes(best)) { this.kx = 640; this.ky = 360; Sound.boing(); if (best >= 0) Voice.say('Здесь Космик уже прятался. Выбери другое свободное место!'); return; }
      this.spot = best; this.used.push(best); this.phase = 'hide'; this.kx = PEEK_SPOTS[best].x; this.ky = PEEK_SPOTS[best].y; this.score = this.used.length; Sound.magic();
      G.burst(this.kx, this.ky - 100, { kind: 'star', n: 20, colors: ['#b8fff0','#fff3a0'], speed: 160 });
      Voice.say('Космик спрятался, но его звёздные искорки видно! Находка идёт на свет…');
      G.wait(1.1, () => { if (G.scene !== this || this.won) return; this.phase = 'found'; this.foundT = 0; Sound.purr(1.2, { dragon: 'nahodka' }); Voice.say('Нашёл! Вот ты где, Космик!'); });
      G.wait(2.5, () => {
        if (G.scene !== this || this.won) return;
        if (this.score === this.goal) { this.win('Три разные прятки удались! Находка нашёл Космика везде, а Космик понял: выходить к друзьям — самая весёлая часть игры.'); }
        else { this.phase = 'drag'; this.kx = 640; this.ky = 360; this.spot = -1; Voice.say('Отличные прятки! Теперь выбери для Космика новое место.'); }
      });
    },
    tick(dt) { if (this.phase === 'found') this.foundT += dt; },
    render(ctx, t) {
      PEEK_SPOTS.forEach((p, i) => {
        const used = this.used.includes(i), active = i === this.spot; ctx.save(); ctx.globalAlpha = used && !active ? 0.48 : 1;
        if (p.kind === 'bush') { for (let j = 0; j < 7; j++) ell(ctx, p.x - 75 + j * 25, p.y - (j % 2) * 24, 48, 56, ['#4f9a84','#62b897','#78c8a4'][j % 3]); Art.sparkle(ctx, p.x + 65, p.y - 70, 13, '#b8fff0'); }
        else if (p.kind === 'rocket') Art.rocket(ctx, p.x, p.y + 70, 0.52, { t });
        else Art.cloud(ctx, p.x, p.y - 45, 1.25, '#e8faff', '#a8c8e8');
        UI.text(ctx, used && !active ? 'Уже было' : p.label, p.x, 620, 21, '#ffffff', 'center', true); ctx.restore();
      });
      if (this.phase !== 'found') {
        ctx.save(); if (this.phase === 'hide') ctx.globalAlpha = 0.35; Art.dragon(ctx, this.kx, this.ky, 0.55, { kind: 'kosmik', t, happy: this.drag, flying: this.drag, lift: this.drag ? 25 : 0 }); ctx.restore();
        for (let i = 0; i < 4; i++) Art.sparkle(ctx, this.kx - 48 + i * 30, this.ky - 160 + Math.sin(t * 4 + i) * 16, 8 + i % 2 * 4, '#fff3a0');
      } else {
        const p = PEEK_SPOTS[this.spot]; Art.dragon(ctx, p.x, p.y, 0.55, { kind: 'kosmik', t, happy: true }); Art.dragon(ctx, p.x + (this.spot === 2 ? -150 : 150), 620, 0.48, { kind: 'nahodka', t, happy: true, look: this.spot === 2 ? 1 : -1 });
        UI.text(ctx, 'НАШЁЛ!', p.x, 255, 38, '#fff3a0', 'center', true);
      }
      if (this.phase === 'drag') UI.text(ctx, this.drag ? 'Выбери место и отпусти' : 'Перетащи Космика', 640, 165, 26, '#ffffff', 'center', true);
      MG.bar(ctx, this.score / this.goal, 'Разные прятки: ' + this.score + ' / ' + this.goal, '#7ee8ff'); MG.hint(ctx, 'Космика можно спрятать в любом ещё не занятом месте', 106);
    },
  });
})();
