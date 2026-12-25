// «Странница»: движущаяся планета-корабль, дракон Руль и живой компас Космик.
// Отдельная история после Цветляндии; двенадцать основных маяков не изменяются.
'use strict';

const WANDERER_SLOTS = [[1020, 200], [1060, 475], [870, 555], [1110, 335]];
const WANDERER_CHAPTERS = [
  [],
  [
    { who: 'rul', text: 'Внутри Странницы есть сады, облачные озёра и комнаты четырёх стихий. Мы возим семена и истории со всей галактики.' },
    { who: 'rul', text: 'Но навигационная карта пуста. Когда маяки погасли, корабль перестал понимать, где друзья и куда лететь дальше.' },
    { who: 'kosmik', text: 'Мур! Я чувствую тёплые огни. Они не исчезли — просто их нужно соединить!' },
  ],
  [
    { who: 'rul', text: 'Ты возвращаешь карте дороги! Каждая игра восстанавливает один её фрагмент: груз, гравитацию, сады и созвездия.' },
    { who: 'narrator', text: 'На стене загораются знакомые огоньки. Их двенадцать — по числу зажжённых тобой маяков.' },
    { who: 'rul', text: 'Раньше мы видели только один следующий маяк. А если соединить все огни сразу, получится целая сеть!' },
  ],
  [
    { who: 'kosmik', text: 'Я вспомнил! Моя звёздная капсула была компасом Странницы. Я чувствовал дружбу и показывал кораблю путь.' },
    { who: 'rul', text: 'В аварию капсула потерялась. Хорошо, что её подобрала ракета космонавта. Мы так долго искали нашего навигатора!' },
    { who: 'kosmik', text: 'Но я не расстанусь с моим космонавтом и друзьями! Компас работает вместе с ними. Мы будем летать вместе!' },
    { who: 'rul', text: 'Конечно! Страннице нужен не пленник, а друг. Осталось включить навигационную сеть из двенадцати маяков.' },
  ],
];

const Wanderer = {
  data() { return S.data.wanderer; },
  available() { return Storm.data().finale; },
  mapPlanets() {
    const list = Storm.mapPlanets();
    return this.data().open ? list.concat([WANDERER_PLANET]) : list;
  },
  count() { return WANDERER_PLANET.games.filter(g => (PS(WANDERER_PLANET.id).games[g.scene] || 0) > 0).length; },
  finalDue() { const d = this.data(); return d.open && d.met && !d.finale && this.count() >= 7; },
  mapPosition() { return WANDERER_SLOTS[this.data().mapSlot % WANDERER_SLOTS.length]; },
  moveOnMap() {
    const d = this.data();
    if (!d.finale) return;
    d.mapSlot = (d.mapSlot + 1 + M.ri(0, 1)) % WANDERER_SLOTS.length; S.save();
  },
  afterWin() {
    if (S.data.planet !== WANDERER_PLANET.id || this.data().finale) return;
    const d = this.data(), n = this.count(), from = G.scene;
    const chapter = n >= 5 ? 3 : n >= 3 ? 2 : n >= 1 ? 1 : 0;
    if (chapter > d.chapter) { d.chapter = chapter; d.pending = true; }
    S.save();
    G.wait(2.8, () => {
      if (G.scene !== from || this.data().finale) return;
      if (this.finalDue()) G.go('wandererFinale');
      else if (d.pending) G.go('wandererStory', { chapter: d.chapter });
    });
  },
  open() {
    const d = this.data(); if (d.open) return;
    d.open = true; d.stage = 'open';
    if (!S.data.unlocked.includes(WANDERER_PLANET.id)) S.data.unlocked.push(WANDERER_PLANET.id);
    stat('wandererOpen'); S.save();
  },
  meet() {
    const d = this.data(); d.met = true; d.stage = d.finale ? 'done' : 'restore'; if (d.finale) { d.pending = false; d.chapter = 4; } PS(WANDERER_PLANET.id).visited = true; S.save();
  },
  finish() {
    const d = this.data(); if (d.finale) return;
    d.finale = true; d.pending = false; d.stage = 'done'; d.chapter = 4;
    stat('wandererDone'); S.save();
  },
  homeLine() {
    const d = this.data(), n = this.count();
    if (d.finale) return 'Навигационная сеть сияет! Космик остаётся с нами, а Странница теперь сама выбирает новый маршрут.';
    if (this.finalDue()) return 'Карта готова! Пора соединить двенадцать маяков и дать Страннице настоящий маршрут.';
    if (d.pending) return 'Руль обнаружил новую часть карты! Поговори с ним и Космиком.';
    return 'Руль восстанавливает корабль. Открыто частей навигационной карты: ' + n + ' из 7.';
  },
  console(ctx, x, y, s, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    Art.rr(ctx, -105, -205, 210, 205, 32); ctx.fillStyle = '#24466c'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#172544'; ctx.stroke();
    Art.rr(ctx, -84, -182, 168, 112, 22); ctx.fillStyle = '#102752'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#7ee8ff'; ctx.stroke();
    const n = Wanderer.count();
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI + i * Math.PI / 6, px = Math.cos(a) * 62, py = -112 + Math.sin(a) * 43;
      Art.roundStar(ctx, px, py, 10, i < n ? '#ffd23f' : '#486584', '#172544');
    }
    for (let i = 0; i < 3; i++) Art.ell(ctx, -55 + i * 55, -38, 14, 14, ['#ff7eb6', '#ffd23f', '#41d982'][i]);
    Art.sparkle(ctx, 65, -170, 12, '#ffffff', 0.6 + Math.sin(t * 3) * 0.25); ctx.restore();
  },
};

// Внутри маленькой планеты скрыт огромный мир корабля-сада.
(function () {
  const oldBg = World.bg;
  World.bg = function (ctx, t, opt) {
    opt = opt || {};
    const pd = PLANET_BY_ID[opt.planet || S.data.planet];
    if (!pd || pd.id !== WANDERER_PLANET.id) return oldBg.call(World, ctx, t, opt);
    const v = G.view, g = ctx.createLinearGradient(0, v.y0, 0, v.y1);
    g.addColorStop(0, '#101b4b'); g.addColorStop(0.52, '#4a84a8'); g.addColorStop(1, '#a0e8d8');
    ctx.fillStyle = g; ctx.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0);
    Art.stars(ctx, 1512, 95, t, 350);
    // Панорамные окна и силуэты далёких миров.
    ctx.save(); ctx.globalAlpha = 0.3; ctx.lineWidth = 16; ctx.strokeStyle = '#b8fff0';
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(180 + i * 320, 285, 145, Math.PI, 0); ctx.stroke(); }
    ctx.restore();
    Art.planet(ctx, 1040, 130, 47, '#ffe6a8', '#ff9a8a', 'rgba(255,255,255,0.45)');
    Art.cloud(ctx, 330 + Math.sin(t * 0.25) * 30, 205, 0.75, '#ffffff', '#bce8ef');
    Art.cloud(ctx, 820 + Math.cos(t * 0.2) * 24, 300, 0.58, '#ffffff', '#bce8ef');
    World.ridge(ctx, 465, 0.009, 30, pd.mount2, 1, false);
    World.ridge(ctx, 515, 0.014, 24, pd.mount, 1, false);
    World.ground(ctx, World.GROUND, t, pd.ground, pd.id);
    if (!opt.noDecor) {
      for (let i = 0; i < 7; i++) {
        const x = 65 + i * 185, y = 575 + (i % 2) * 55;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - 15, y - 80, x + 8, y - 115); ctx.lineWidth = 8; ctx.strokeStyle = '#276c64'; ctx.stroke();
        Art.roundStar(ctx, x + 8, y - 120, 23 + Math.sin(t * 2 + i) * 2, ['#ffd23f', '#7ee8ff', '#ff7eb6'][i % 3], '#24466c');
        Art.ell(ctx, x - 18, y - 64, 23, 10, '#70d998', -0.4);
      }
    }
  };
})();

function wandererPanel(ctx, text, color) {
  Art.rr(ctx, 120, 25, 1040, 132, 30); ctx.fillStyle = 'rgba(255,255,255,0.96)'; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = color || '#7ee8ff'; ctx.stroke();
  UI.wrap(ctx, text, 640, 91, 950, 29, '#28345f', 36);
}
function wandererCharacters(ctx, t, happy) {
  Art.dragon(ctx, 250, 650, 0.7, { kind: 'rul', t, happy, look: 1 });
  Art.dragon(ctx, 1030, 650, 0.62, { kind: 'kosmik', t, happy: true, flying: true, lift: 45 + Math.sin(t * 2) * 12, look: -1 });
}

// Три визуальных прогноза: к звезде, вдоль хвоста кометы, между двумя маяками.
const WANDERER_RIDDLES = [
  { hint: 'Правило 1: Странница летит к большой звезде. Где она появится?', choices: [[290, 510], [650, 490], [955, 405]], answer: 2 },
  { hint: 'Правило 2: теперь корабль летит вдоль хвоста кометы. Выбери следующую точку!', choices: [[910, 180], [930, 490], [560, 185]], answer: 1 },
  { hint: 'Правило 3: Странница остановится ровно между двумя маяками. Где?', choices: [[380, 510], [650, 420], [1010, 520]], answer: 1 },
];
G.scenes.wandererAwaken = {
  enter() {
    if (!Wanderer.available()) { G.go('map'); return; }
    if (Wanderer.data().open) { G.go('map'); return; }
    this.phase = 0; this.step = 0; this.lock = false; this.intro = 0;
    this.lines = [
      'Смотри: на новой орбите пусто. Но тёмный кружок только что был совсем в другом месте. Эта планета движется сама!',
      'Космик узнаёт её сигнал и отвечает тремя короткими вспышками. Похоже, он знал этот корабль раньше!',
    ];
    UI.homeButton(this);
    this.nextBtn = UI.add(this, { x: 1190, y: 640, r: 50, icon: 'next', color: '#38d6c3', pulse: true, onTap: () => this.next() });
    Voice.say(this.lines[0]);
  },
  next() {
    if (G.fadeDir) return;
    if (this.phase === 0) {
      if (++this.intro < this.lines.length) { Voice.say(this.lines[this.intro]); return; }
      this.phase = 1; this.nextBtn.hidden = true;
      Voice.say(WANDERER_RIDDLES[0].hint); return;
    }
    if (this.phase === 2) { Voice.stop(); G.go('map', { reveal: WANDERER_PLANET.id }); }
  },
  down(x, y) {
    if (this.phase !== 1 || this.lock) return;
    const r = WANDERER_RIDDLES[this.step];
    for (let i = 0; i < r.choices.length; i++) if (Math.hypot(x - r.choices[i][0], y - r.choices[i][1]) < 82) {
      if (i !== r.answer) { Sound.boing(); Voice.say('Это другая точка. Ещё раз посмотри на подсказку и попробуй!'); return; }
      this.lock = true; Sound.magic(); G.burst(x, y, { kind: 'star', n: 24, speed: 260 });
      this.step++;
      if (this.step >= 3) {
        Wanderer.open(); this.phase = 2; this.nextBtn.hidden = false;
        Voice.say('Все три прогноза верны! Странница остановилась и приглашает нас внутрь. Полетели!');
      } else {
        Voice.say('Точно! Первая вспышка ответа получена.');
        G.wait(0.8, () => { if (G.scene === this && this.phase === 1) { this.lock = false; Voice.say(WANDERER_RIDDLES[this.step].hint); } });
      }
      return;
    }
  },
  draw(ctx) {
    const t = G.t, v = G.view, g = ctx.createLinearGradient(0, v.y0, 0, v.y1);
    g.addColorStop(0, '#050a28'); g.addColorStop(1, '#263f72'); ctx.fillStyle = g; ctx.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0);
    Art.stars(ctx, 1501, 180, t);
    ctx.save(); ctx.setLineDash([12, 14]); ctx.beginPath(); ctx.ellipse(650, 390, 500, 245, -0.08, 0, Math.PI * 2); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(126,232,255,0.38)'; ctx.stroke(); ctx.restore();
    Art.dragon(ctx, 155, 650, 0.58, { kind: 'kosmik', t, happy: this.phase > 0, fire: this.phase > 0 && Math.sin(t * 8) > 0.4 ? 0.5 : 0 });
    if (this.phase === 0) {
      const x = 650 + Math.sin(t * 0.8) * 270, y = 370 + Math.cos(t * 0.8) * 100;
      Art.planet(ctx, x, y, 58, '#25354e', '#152139', '#7ee8ff');
      wandererPanel(ctx, this.lines[this.intro], '#7ee8ff');
    } else if (this.phase === 1) {
      const r = WANDERER_RIDDLES[this.step];
      if (this.step === 0) {
        Art.planet(ctx, 355, 340, 48, '#25354e', '#152139', '#7ee8ff');
        Art.roundStar(ctx, 975, 275, 70, '#ffd23f', '#8a5a2a'); Art.sparkle(ctx, 975, 275, 110, '#fff8c0', 0.6);
      } else if (this.step === 1) {
        Art.comet(ctx, 270, 230, 0.72, t, { dir: 0.45 });
        ctx.beginPath(); ctx.moveTo(320, 270); ctx.lineTo(900, 470); ctx.setLineDash([12, 16]); ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(126,232,255,0.6)'; ctx.stroke(); ctx.setLineDash([]);
      } else {
        Art.beacon(ctx, 365, 360, 0.7, true, t, ['#ff7eb6', '#ffd23f']);
        Art.beacon(ctx, 920, 360, 0.7, true, t, ['#7ee8ff', '#b07cff']);
        ctx.save(); ctx.setLineDash([8, 12]); ctx.beginPath(); ctx.moveTo(420, 330); ctx.lineTo(865, 330); ctx.lineWidth = 4; ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.restore();
      }
      r.choices.forEach((p, i) => {
        ctx.save(); ctx.globalAlpha = 0.8; Art.ell(ctx, p[0], p[1], 58 + Math.sin(t * 3 + i) * 4, 58 + Math.sin(t * 3 + i) * 4, 'rgba(126,232,255,0.16)');
        ctx.lineWidth = 5; ctx.strokeStyle = '#b8fff0'; ctx.stroke(); Art.sparkle(ctx, p[0], p[1], 18, '#ffffff'); ctx.restore();
      });
      wandererPanel(ctx, r.hint + '  Прогноз: ' + (this.step + 1) + ' / 3', '#ffd23f');
    } else {
      Art.planet(ctx, 650, 390, 112, '#79d6bd', '#385b83', '#ffffff');
      Art.rr(ctx, 610, 360, 80, 100, 36); ctx.fillStyle = '#172c55'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#ffd23f'; ctx.stroke();
      Art.sparkle(ctx, 650, 405, 28 + Math.sin(t * 4) * 5, '#ffffff');
      wandererPanel(ctx, 'Странница найдена! Нажми на стрелку, затем выбери её на карте.', '#41d982');
    }
  },
};

// Первый вход: маленькая планета оказывается огромным кораблём-садами.
G.scenes.wandererIntro = {
  enter() {
    if (!Wanderer.data().open) { G.go('map'); return; }
    this.i = 0;
    this.lines = [
      { who: 'narrator', text: 'Снаружи Странница кажется маленькой и неприметной. Но за круглой дверью ракету встречает целый огромный мир!' },
      { who: 'rul', text: 'Привет! Я Руль, дракон-проводник. Добро пожаловать в сады, облачные озёра и комнаты стихий нашей планеты-корабля.' },
      { who: 'rul', text: 'Посмотри на навигационную карту: она почти пустая. Мы собирали семена и истории, но потеряли маршрут, когда маяки погасли.' },
      { who: 'kosmik', text: 'Мур-р! Мои звёздочки сами тянутся к карте. Кажется, я знаю, как вернуть ей дороги. Только я остаюсь с моими друзьями!' },
      { who: 'rul', text: 'Вместе — так даже лучше! Сыграй в семь корабельных игр. Каждая восстановит часть маршрута и поможет нам понять тайну Космика.' },
    ];
    UI.homeButton(this);
    UI.add(this, { x: 1190, y: 640, r: 50, icon: 'next', color: '#38d6c3', pulse: true, onTap: () => this.next() });
    this.say();
  },
  say() { const s = this.lines[this.i]; Voice.say(s.text); if (s.who === 'rul') Sound.purr(1.3, { dragon: 'rul' }); if (s.who === 'kosmik') Sound.purr(1.3, { dragon: 'kosmik' }); },
  next() {
    if (G.fadeDir) return;
    if (this.i < this.lines.length - 1) { this.i++; this.say(); return; }
    Wanderer.meet(); Voice.stop(); G.go('home', { planet: WANDERER_PLANET.id });
  },
  draw(ctx) {
    const t = G.t;
    if (this.i === 0) {
      const v = G.view, g = ctx.createLinearGradient(0, v.y0, 0, v.y1); g.addColorStop(0, '#07102f'); g.addColorStop(1, '#355e8a');
      ctx.fillStyle = g; ctx.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0); Art.stars(ctx, 1544, 140, t);
      Art.planet(ctx, 660, 390, 130, '#79d6bd', '#385b83', '#ffffff');
      Art.rr(ctx, 615, 360, 90, 120, 42); ctx.fillStyle = '#172c55'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#ffd23f'; ctx.stroke();
      Art.rocket(ctx, 300, 510, 0.65, { t, flame: 1 });
    } else {
      World.bg(ctx, t, { planet: WANDERER_PLANET.id, noDecor: false });
      if (this.i === 2) {
        Art.rr(ctx, 435, 235, 410, 280, 28); ctx.fillStyle = 'rgba(12,35,73,0.88)'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#7ee8ff'; ctx.stroke();
        ctx.save(); ctx.setLineDash([8, 12]); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(480, 300 + i * 65); ctx.lineTo(790, 340 + i * 30); ctx.lineWidth = 3; ctx.strokeStyle = '#547a9a'; ctx.stroke(); } ctx.restore();
      }
      wandererCharacters(ctx, t, this.i === 4);
    }
    wandererPanel(ctx, this.lines[this.i].text, this.lines[this.i].who === 'rul' ? '#41d9c8' : '#b07cff');
  },
};

G.scenes.wandererStory = {
  enter(a) {
    this.ch = M.clamp((a && a.chapter) || Wanderer.data().chapter, 1, 3); this.i = 0;
    UI.homeButton(this);
    UI.add(this, { x: 1190, y: 640, r: 50, icon: 'next', color: '#38d6c3', pulse: true, onTap: () => this.next() });
    this.say();
  },
  say() {
    const s = WANDERER_CHAPTERS[this.ch][this.i]; Voice.say(s.text);
    if (s.who === 'rul') Sound.purr(1.2, { dragon: 'rul' });
    if (s.who === 'kosmik') Sound.purr(1.4, { dragon: 'kosmik' });
  },
  next() {
    if (G.fadeDir) return;
    if (this.i < WANDERER_CHAPTERS[this.ch].length - 1) { this.i++; this.say(); return; }
    const d = Wanderer.data(); d.pending = false; d.stage = 'restore'; S.save();
    Voice.stop(); G.go('home', { planet: WANDERER_PLANET.id });
  },
  draw(ctx) {
    const t = G.t; World.bg(ctx, t, { planet: WANDERER_PLANET.id, noDecor: false });
    Art.rr(ctx, 450, 225, 380, 270, 30); ctx.fillStyle = 'rgba(12,35,73,0.88)'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#7ee8ff'; ctx.stroke();
    const total = 12, lit = this.ch === 1 ? 2 : this.ch === 2 ? 7 : 12;
    for (let i = 0; i < total; i++) {
      const a = i * Math.PI * 2 / total, x = 640 + Math.cos(a) * 140, y = 355 + Math.sin(a) * 95;
      if (i < lit && i > 0) { const pa = (i - 1) * Math.PI * 2 / total; ctx.beginPath(); ctx.moveTo(640 + Math.cos(pa) * 140, 355 + Math.sin(pa) * 95); ctx.lineTo(x, y); ctx.lineWidth = 3; ctx.strokeStyle = '#7ee8ff'; ctx.stroke(); }
      Art.roundStar(ctx, x, y, 13, i < lit ? '#ffd23f' : '#486584', '#172544');
    }
    wandererCharacters(ctx, t, this.ch === 3);
    const s = WANDERER_CHAPTERS[this.ch][this.i];
    wandererPanel(ctx, s.text, s.who === 'rul' ? '#41d9c8' : s.who === 'kosmik' ? '#b07cff' : '#7ee8ff');
  },
};

// Финал: ребёнок сам соединяет двенадцать маяков в сеть.
G.scenes.wandererFinale = {
  enter() {
    if (!Wanderer.finalDue() && !Wanderer.data().finale) { G.go('home', { planet: WANDERER_PLANET.id }); return; }
    this.lit = Wanderer.data().finale ? Array.from({ length: 12 }, (_, i) => i) : [];
    this.done = Wanderer.data().finale;
    UI.homeButton(this);
    this.nextBtn = UI.add(this, { x: 1190, y: 640, r: 50, icon: 'next', color: '#41d982', pulse: true, hidden: !this.done,
      onTap: () => { Voice.stop(); G.go(typeof Stellar !== 'undefined' && Stellar.available() && !Stellar.data().open ? 'stellarAwaken' : 'home', { planet: WANDERER_PLANET.id }); } });
    Voice.say(this.done ? 'Навигационная сеть работает! Космик — наш почётный навигатор, и он остаётся с друзьями.' : 'Вся карта восстановлена! Коснись двенадцати маяков и соедини их огни в одну навигационную сеть.');
  },
  down(x, y) {
    if (this.done) return;
    for (let i = 0; i < 12; i++) {
      const p = this.node(i);
      if (!this.lit.includes(i) && Math.hypot(x - p[0], y - p[1]) < 60) {
        this.lit.push(i); Sound.chime(0.8 + i * 0.055); G.burst(p[0], p[1], { kind: 'star', n: 18, speed: 190 });
        if (this.lit.length === 12) {
          this.done = true; Wanderer.finish(); this.nextBtn.hidden = false; Sound.win();
          G.burst(640, 365, { kind: 'confetti', n: 70, speed: 350 });
          Voice.say('Получилось! Теперь Странница видит всех друзей и может путешествовать сама. А Космик остаётся с нами — наш почётный навигатор!');
        }
        return;
      }
    }
  },
  node(i) { const a = -Math.PI / 2 + i * Math.PI * 2 / 12; return [640 + Math.cos(a) * 355, 380 + Math.sin(a) * 215]; },
  draw(ctx) {
    const t = G.t, v = G.view, g = ctx.createLinearGradient(0, v.y0, 0, v.y1); g.addColorStop(0, '#07102f'); g.addColorStop(1, '#285d79');
    ctx.fillStyle = g; ctx.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0); Art.stars(ctx, 1517, 170, t);
    // Линии появляются постепенно и остаются видимыми после каждого касания.
    ctx.save(); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(126,232,255,0.68)';
    for (let j = 1; j < this.lit.length; j++) {
      const a = this.node(this.lit[j - 1]), b = this.node(this.lit[j]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    }
    if (this.done) { const a = this.node(this.lit[11]), b = this.node(this.lit[0]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    ctx.restore();
    Art.planet(ctx, 640, 385, 83, '#79d6bd', '#385b83', '#ffffff');
    Art.roundStar(ctx, 640, 385, 31 + Math.sin(t * 3) * 3, '#ffd23f', '#6a4a2a');
    for (let i = 0; i < 12; i++) {
      const p = this.node(i), on = this.lit.includes(i);
      if (on) { ctx.save(); ctx.globalAlpha = 0.35; Art.ell(ctx, p[0], p[1], 58, 58); ctx.fillStyle = Art.rg(ctx, p[0], p[1], 58, '#fff8a0', 'rgba(255,255,255,0)', 0, 0); ctx.fill(); ctx.restore(); }
      Art.ell(ctx, p[0], p[1], 35, 35, on ? '#ffd23f' : '#334d75'); ctx.lineWidth = 5; ctx.strokeStyle = on ? '#ffffff' : '#7ea4c0'; ctx.stroke();
      UI.text(ctx, String(i + 1), p[0], p[1] + 1, 23, on ? '#26345f' : '#d8f4ff', 'center', false);
    }
    Art.dragon(ctx, 170, 680, 0.47, { kind: 'rul', t, happy: this.done });
    Art.dragon(ctx, 1100, 680, 0.43, { kind: 'kosmik', t, happy: true, flying: true, lift: 25 });
    const text = this.done ? 'Навигационная сеть готова! Космик не прощается с друзьями — теперь они летают вместе.' : 'Коснись всех двенадцати маяков. Зажжено: ' + this.lit.length + ' / 12';
    Art.rr(ctx, 160, 20, 960, 86, 30); ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = this.done ? '#41d982' : '#7ee8ff'; ctx.stroke();
    UI.wrap(ctx, text, 640, 62, 880, 27, '#28345f', 32);
  },
};
