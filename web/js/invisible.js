// «Невидимия»: Находка, светящиеся следы и безопасная игра в прятки.
// Отдельная история после Горячей звезды; двенадцать основных планет не изменяются.
'use strict';

const INVISIBLE_CHAPTERS = [
  [],
  [
    { who: 'nahodka', text: 'Я Находка. Это я оставлял следы, двигал траву и стучал из пустоты. Значит, ты всё-таки меня ищешь!' },
    { who: 'kosmik', text: 'Мы ищем! Но почему вся планета спряталась вместе с тобой?' },
    { who: 'nahodka', text: 'Я начал игру в прятки очень давно. Спрятал нас так хорошо, что никто не мог найти дорогу. А потом мне стало неловко выходить первым.' },
  ],
  [
    { who: 'nahodka', text: 'Я думал: вдруг никто и не собирался меня искать? Поэтому оставлял подсказки — вдруг кто-нибудь всё же заметит.' },
    { who: 'narrator', text: 'Рядом с каждой найденной вещью появляется тёплый цвет. Невидимия не исчезает: она просто ждёт, когда в её игру включатся друзья.' },
    { who: 'kosmik', text: 'В прятки играют не для того, чтобы остаться одному. Самое радостное — когда тебя находят!' },
  ],
  [
    { who: 'nahodka', text: 'Ты нашёл мои тени, отпечатки и звуковые круги. Оказывается, быть найденным совсем не обидно. Это значит — тебя ждали!' },
    { who: 'nahodka', text: 'Я почти готов показать всю планету. Но можно мы закончим игру как настоящие друзья — одной последней находкой?' },
    { who: 'kosmik', text: 'Конечно! Мы соберём все признаки и найдём тебя вместе. А потом придумаем новые прятки, где каждый может выйти и сказать: «Я здесь!»' },
  ],
];

const Invisible = {
  data() { return S.data.invisible; },
  available() { return Stellar.data().finale; },
  mapPlanets() {
    const list = Wanderer.mapPlanets();
    return this.data().open ? list.concat([INVISIBLE_PLANET]) : list;
  },
  count() { return INVISIBLE_PLANET.games.filter(g => (PS(INVISIBLE_PLANET.id).games[g.scene] || 0) > 0).length; },
  finalDue() { const d = this.data(); return d.open && d.met && !d.finale && this.count() >= 7; },
  afterWin() {
    if (S.data.planet !== INVISIBLE_PLANET.id || this.data().finale) return;
    const d = this.data(), n = this.count(), from = G.scene;
    const chapter = n >= 5 ? 3 : n >= 3 ? 2 : n >= 1 ? 1 : 0;
    if (chapter > d.chapter) { d.chapter = chapter; d.pending = true; }
    S.save();
    G.wait(2.8, () => {
      if (G.scene !== from || this.data().finale) return;
      if (this.finalDue()) G.go('invisibleFinale');
      else if (d.pending) G.go('invisibleStory', { chapter: d.chapter });
    });
  },
  open() {
    const d = this.data(); if (d.open) return;
    d.open = true; d.stage = 'arrive';
    if (!S.data.unlocked.includes(INVISIBLE_PLANET.id)) S.data.unlocked.push(INVISIBLE_PLANET.id);
    stat('invisibleOpen'); S.save();
  },
  meet() {
    const d = this.data(); d.met = true; d.stage = d.finale ? 'done' : 'seek'; if (d.finale) { d.pending = false; d.chapter = 4; } PS(INVISIBLE_PLANET.id).visited = true; S.save();
  },
  choose(kind) {
    if (!this.data().finale || !['star', 'rocket', 'kosmik'].includes(kind)) return;
    this.data().nextHide = kind; S.save(); Sound.magic();
    const name = kind === 'star' ? 'Звезда спряталась, но оставила золотой контур!' : kind === 'rocket' ? 'Ракета стала невидимой. Космонавт видит её мягкую тень!' : 'Космик спрятался и хихикает. Его звёздочки всё равно видно!';
    Voice.say(name);
  },
  finish() {
    const d = this.data(); if (d.finale) return;
    d.finale = true; d.pending = false; d.stage = 'done'; d.chapter = 4;
    stat('invisibleDone'); Ach.check(); S.save();
  },
  homeLine() {
    const d = this.data(), n = this.count();
    if (d.finale) {
      const next = d.nextHide === 'star' ? 'следующей спрячется звезда' : d.nextHide === 'rocket' ? 'следующей спрячется ракета' : d.nextHide === 'kosmik' ? 'следующим спрячется Космик' : 'можно выбрать новые шуточные прятки в финале книги';
      return 'Невидимия сияет! Находка — лучший прятальщик галактики, и ' + next + '.';
    }
    if (this.finalDue()) return 'Все семь подсказок найдены! Пора собрать их вместе и завершить большие прятки.';
    if (d.pending) return 'Находка оставил новый светящийся знак. Поговори с ним и Космиком!';
    return 'Проявлено частей Невидимии: ' + n + ' из 7. Смотри на тени, следы и движение — подсказки не исчезают!';
  },
  planet(ctx, x, y, r, t) {
    const n = this.count(), done = this.data().finale, k = done ? 1 : 0.18 + n * 0.105;
    ctx.save(); ctx.globalAlpha = Math.max(0.25, k);
    Art.planet(ctx, x, y, r, done ? '#b8fff0' : '#667b9c', done ? '#61c99e' : '#273556', null);
    ctx.restore();
    if (!done) {
      ctx.save(); ctx.setLineDash([7, 8]); ctx.beginPath(); ctx.arc(x, y, r + 8 + Math.sin(t * 3) * 2, 0, Math.PI * 2); ctx.lineWidth = 4; ctx.strokeStyle = '#b8fff0'; ctx.stroke(); ctx.restore();
      Art.sparkle(ctx, x + r * 0.55, y - r * 0.65, 10, '#ffffff', 0.8);
    }
  },
  hideout(ctx, x, y, s, t) {
    const on = this.data().finale;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    Art.ell(ctx, 0, 4, 105, 25, 'rgba(20,16,55,0.3)');
    ctx.beginPath(); ctx.moveTo(-83, 0); ctx.quadraticCurveTo(-102, -142, 0, -180); ctx.quadraticCurveTo(102, -142, 83, 0); ctx.closePath();
    ctx.fillStyle = on ? '#8ddac2' : 'rgba(83,99,145,0.4)'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#b8fff0'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-50, -4); ctx.quadraticCurveTo(-58, -106, 0, -138); ctx.quadraticCurveTo(58, -106, 50, -4); ctx.closePath(); ctx.fillStyle = '#182345'; ctx.fill();
    for (let i = 0; i < 5; i++) Art.sparkle(ctx, -52 + i * 27, -62 - (i % 2) * 37 + Math.sin(t * 2 + i) * 4, 7 + i % 2 * 3, i % 2 ? '#ff9ad5' : '#fff3a0', 0.75);
    UI.text(ctx, 'ТУК-ТУК', 0, -82, 18, '#d8fff4', 'center', true); ctx.restore();
  },
};

// До финала Находка виден как мягкий светящийся силуэт, а не исчезает из интерфейсов.
(function () {
  const oldDragon = Art.dragon;
  Art.dragon = function (ctx, x, y, s, o) {
    o = o || {};
    if (o.kind !== 'nahodka' || !S.data || Invisible.data().finale) return oldDragon(ctx, x, y, s, o);
    ctx.save(); ctx.globalAlpha *= 0.46 + Invisible.count() * 0.055;
    oldDragon(ctx, x, y, s, Object.assign({}, o, { glow: true }));
    Art.sparkle(ctx, x - 45 * s, y - 210 * s, 11 * s, '#ffffff', 0.8);
    Art.sparkle(ctx, x + 55 * s, y - 145 * s, 8 * s, '#ff9ad5', 0.8); ctx.restore();
  };

  const oldBg = World.bg;
  World.bg = function (ctx, t, opt) {
    opt = opt || {};
    const pd = PLANET_BY_ID[opt.planet || S.data.planet];
    if (!pd || pd.id !== INVISIBLE_PLANET.id) return oldBg.call(World, ctx, t, opt);
    const v = G.view, n = Invisible.count(), done = Invisible.data().finale, amount = done ? 1 : 0.22 + n * 0.1;
    const g = ctx.createLinearGradient(0, v.y0, 0, v.y1); g.addColorStop(0, done ? '#243d72' : '#090b2c'); g.addColorStop(0.55, done ? '#6f87ba' : '#35477e'); g.addColorStop(1, done ? '#b8fff0' : '#7184a5');
    ctx.fillStyle = g; ctx.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0); Art.stars(ctx, 2603, 120, t, 390);
    ctx.save(); ctx.globalAlpha = amount;
    World.ridge(ctx, 470, 0.009, 34, pd.mount2, 1, false); World.ridge(ctx, 525, 0.013, 24, pd.mount, 1, false);
    World.ground(ctx, World.GROUND, t, pd.ground, pd.id); ctx.restore();
    if (!opt.noDecor) for (let i = 0; i < 7; i++) {
      const x = 70 + i * 188, y = 610 - (i % 2) * 28, on = done || i < n;
      ctx.save(); ctx.globalAlpha = on ? 1 : 0.32;
      Art.ell(ctx, x, y, 45, 19, on ? ['#ff9ad5', '#7ee8ff', '#fff3a0'][i % 3] : '#526788');
      for (let j = 0; j < 5; j++) { ctx.beginPath(); ctx.moveTo(x - 28 + j * 14, y - 4); ctx.quadraticCurveTo(x - 40 + j * 17, y - 45, x - 30 + j * 15, y - 65 - (j % 2) * 18); ctx.lineWidth = 5; ctx.strokeStyle = on ? '#b8fff0' : '#7085a4'; ctx.stroke(); }
      if (on) Art.sparkle(ctx, x + 28, y - 85, 12, '#ffffff', 0.8); ctx.restore();
    }
    ctx.save(); ctx.globalAlpha = done ? 0.12 : Math.max(0.12, 0.45 - n * 0.045); ctx.fillStyle = '#e0ecff';
    for (let i = 0; i < 24; i++) Art.ell(ctx, (i * 173 + 57) % 1280 + Math.sin(t + i) * 8, 170 + (i * 71) % 390, 4 + i % 4, 4 + i % 4); ctx.restore();
  };
})();

function invisiblePanel(ctx, text, color) {
  Art.rr(ctx, 110, 22, 1060, 136, 30); ctx.fillStyle = 'rgba(250,253,255,0.96)'; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = color || '#7ee8ff'; ctx.stroke(); UI.wrap(ctx, text, 640, 90, 970, 28, '#29365f', 35);
}
function invisibleCharacters(ctx, t, happy) {
  Art.dragon(ctx, 255, 665, 0.7, { kind: 'nahodka', t, happy, look: 1 });
  Art.dragon(ctx, 1030, 660, 0.58, { kind: 'kosmik', t, happy: true, flying: true, lift: 35 + Math.sin(t * 2) * 12, look: -1 });
}
function invisibleFootprint(ctx, x, y, s, color, flip) {
  ctx.save(); ctx.translate(x, y); ctx.scale(flip ? -s : s, s); ctx.rotate(-0.25);
  Art.ell(ctx, 0, 8, 13, 22, color || '#b8fff0');
  for (let i = 0; i < 3; i++) Art.ell(ctx, -10 + i * 10, -15 - (i % 2) * 4, 5, 7, color || '#b8fff0'); ctx.restore();
}

const INVISIBLE_STEPS = [[365,490],[525,390],[690,475],[865,355]];
G.scenes.invisibleAwaken = {
  enter() {
    if (!Invisible.available()) { G.go('map'); return; }
    if (Invisible.data().open) { G.go('map', { reveal: INVISIBLE_PLANET.id }); return; }
    this.phase = 'intro'; this.i = 0; this.step = 0; this.done = false;
    this.lines = [
      'Смотри на карту внимательно: обычных планет двенадцать, а теней между созвездиями — тринадцать. Одна тень лишняя!',
      'Космик слышит знакомое «тук-тук». Но теперь стук доносится не из ракеты, а из совсем пустого места.',
      'Коснись лишней тени. Если место кажется пустым, это ещё не значит, что там никого нет!',
    ];
    UI.homeButton(this);
    this.nextBtn = UI.add(this, { x: 1190, y: 640, r: 50, icon: 'next', color: '#38d6c3', pulse: true, onTap: () => this.next() });
    Voice.say(this.lines[0]);
  },
  next() {
    if (G.fadeDir) return;
    if (this.done) { Voice.stop(); G.go('map', { reveal: INVISIBLE_PLANET.id }); return; }
    if (this.phase !== 'intro') return;
    if (++this.i < this.lines.length) { Voice.say(this.lines[this.i]); return; }
    this.phase = 'shadow'; this.nextBtn.hidden = true; Voice.say('Найди большую лишнюю тень в центре и коснись её.');
  },
  down(x, y) {
    if (this.done) return;
    if (this.phase === 'shadow' && Math.hypot(x - 650, y - 390) < 135) {
      this.phase = 'steps'; this.step = 0; Sound.pop(0.8); G.burst(650, 390, { kind: 'star', n: 18, colors: ['#b8fff0', '#ff9ad5'], speed: 160 });
      Voice.say('Хихи! Появился светящийся след. Коснись его, а затем каждого следующего. Все следы остаются на месте!'); return;
    }
    if (this.phase === 'steps') {
      const p = INVISIBLE_STEPS[this.step];
      if (Math.hypot(x - p[0], y - p[1]) < 75) {
        this.step++; Sound.chime(0.8 + this.step * 0.09); G.burst(p[0], p[1], { kind: 'star', n: 10, colors: ['#b8fff0', '#ffffff'], speed: 120 });
        if (this.step === INVISIBLE_STEPS.length) { this.phase = 'knock'; Voice.say('Следы привели к пустому кругу. Отсюда снова слышно «тук-тук»! Коснись звуковых колец.'); }
      } else { Sound.boing(); Voice.say('Ищи самый яркий след. Он мягко светится и ждёт тебя.'); }
      return;
    }
    if (this.phase === 'knock' && Math.hypot(x - 650, y - 390) < 150) {
      this.done = true; this.phase = 'done'; Invisible.open(); this.nextBtn.hidden = false; Sound.magic(); Sound.win();
      for (let i = 0; i < 4; i++) setTimeout(() => G.burst(M.rnd(360, 940), M.rnd(210, 520), { kind: 'star', n: 22, speed: 250 }), i * 170);
      Voice.say('Тук-тук — это приглашение! Пустое место оказалось входом на Невидимию. Нажми стрелку и выбери проявившуюся планету на карте!');
    }
  },
  draw(ctx) {
    const t = G.t, v = G.view, g = ctx.createLinearGradient(0, v.y0, 0, v.y1); g.addColorStop(0, '#050720'); g.addColorStop(1, '#344b7c');
    ctx.fillStyle = g; ctx.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0); Art.stars(ctx, 2611, 180, t);
    Art.dragon(ctx, 145, 670, 0.47, { kind: 'kosmik', t, happy: this.phase !== 'intro', flying: true, lift: 18 });
    if (this.phase === 'intro') {
      for (let i = 0; i < 12; i++) { const x = 305 + (i % 6) * 135, y = 305 + ((i / 6) | 0) * 145; Art.planet(ctx, x, y, 30, ['#ff9ad5','#7ee8ff','#ffd23f'][i % 3], '#53658f'); Art.ell(ctx, x + 43, y + 25, 28, 10, 'rgba(8,10,35,0.5)'); }
      Art.ell(ctx, 1080, 465, 72 + Math.sin(t * 3) * 4, 29, 'rgba(184,255,240,0.32)'); Art.sparkle(ctx, 1080, 450, 22, '#b8fff0');
      invisiblePanel(ctx, this.lines[this.i], '#7ee8ff');
    } else if (this.phase === 'shadow') {
      for (let i = 0; i < 12; i++) { const a = i * Math.PI * 2 / 12; Art.ell(ctx, 650 + Math.cos(a) * 385, 390 + Math.sin(a) * 205, 35, 14, 'rgba(12,17,48,0.55)', a); }
      ctx.save(); ctx.setLineDash([10, 12]); ctx.beginPath(); ctx.arc(650, 390, 120 + Math.sin(t * 3) * 5, 0, Math.PI * 2); ctx.lineWidth = 7; ctx.strokeStyle = '#b8fff0'; ctx.stroke(); ctx.restore();
      Art.ell(ctx, 650, 400, 105, 42, 'rgba(184,255,240,0.22)'); UI.text(ctx, 'Лишняя тень', 650, 555, 26, '#ffffff', 'center', true); invisiblePanel(ctx, 'Коснись большой тени в центре. Она не похожа на остальные!', '#ffd23f');
    } else if (this.phase === 'steps') {
      INVISIBLE_STEPS.forEach((p, i) => { const active = i === this.step, past = i < this.step; ctx.save(); ctx.globalAlpha = past ? 0.55 : active ? 1 : 0.22; if (active) { Art.ell(ctx, p[0], p[1], 55 + Math.sin(t * 5) * 5, 55 + Math.sin(t * 5) * 5, 'rgba(184,255,240,0.18)'); } invisibleFootprint(ctx, p[0], p[1], active ? 1.5 : 1.15, past ? '#fff3a0' : '#b8fff0', i % 2); if (active) UI.text(ctx, i ? 'Сюда' : 'Начни', p[0], p[1] - 72, 22, '#ffffff', 'center', true); ctx.restore(); });
      invisiblePanel(ctx, 'Иди по следам: ' + this.step + ' / ' + INVISIBLE_STEPS.length + '. Самый яркий след — следующий.', '#7ee8ff');
    } else {
      Invisible.planet(ctx, 650, 390, this.done ? 118 : 82, t);
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(650, 390, 100 + ((t * 45 + i * 55) % 165), 0, Math.PI * 2); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(184,255,240,' + (0.7 - i * 0.15) + ')'; ctx.stroke(); }
      UI.text(ctx, 'ТУК-ТУК!', 650, 390, 31, '#ffffff', 'center', true);
      invisiblePanel(ctx, this.done ? 'Вход на Невидимию найден! Нажми стрелку, затем коснись новой планеты на карте.' : 'Коснись пустого круга со звуковыми кольцами.', this.done ? '#41d982' : '#b07cff');
    }
  },
};

G.scenes.invisibleIntro = {
  enter() {
    this.i = 0;
    this.lines = [
      { who: 'narrator', text: 'Ракета опускается на планету, которой словно нет. Под ногами проступает мягкая трава, а в воздухе один за другим загораются драконьи следы.' },
      { who: 'nahodka', text: 'Тук-тук! Ты нашёл дорогу! Я Находка. Не пугайся, если не видишь меня целиком — я очень хорошо прячусь.' },
      { who: 'narrator', text: 'Рядом слышно хихиканье. Невидимый хвост задевает траву, крыло отбрасывает тень, а маленькая лапка оставляет светящийся отпечаток.' },
      { who: 'nahodka', text: 'Давай играть! Каждая игра поможет проявить часть планеты. Неверное касание ничего не отнимает: подсказка останется и подождёт.' },
      { who: 'nahodka', text: 'А когда ты пройдёшь все семь игр, я расскажу, почему спрятал целый мир. Может быть, тогда мы закончим мои самые долгие прятки!' },
    ];
    if (!Invisible.data().open) { G.go('map'); return; }
    UI.homeButton(this); UI.add(this, { x: 1190, y: 640, r: 50, icon: 'next', color: '#38d6c3', pulse: true, onTap: () => this.next() }); this.say();
  },
  say() { const s = this.lines[this.i]; Voice.say(s.text); if (s.who === 'nahodka') Sound.purr(1.3, { dragon: 'nahodka' }); },
  next() {
    if (G.fadeDir) return;
    if (this.i < this.lines.length - 1) { this.i++; this.say(); return; }
    Invisible.meet(); Voice.stop(); G.go('home', { planet: INVISIBLE_PLANET.id });
  },
  draw(ctx) {
    const t = G.t; World.bg(ctx, t, { planet: INVISIBLE_PLANET.id, noDecor: false });
    if (this.i === 0) Art.rocket(ctx, 165, 635, 0.55, { t });
    if (this.i === 2) for (let i = 0; i < 4; i++) invisibleFootprint(ctx, 440 + i * 125, 470 - (i % 2) * 55, 1.2, '#b8fff0', i % 2);
    invisibleCharacters(ctx, t, this.i >= 3); invisiblePanel(ctx, this.lines[this.i].text, this.lines[this.i].who === 'nahodka' ? '#ff9ad5' : '#7ee8ff');
  },
};

G.scenes.invisibleStory = {
  enter(a) {
    this.ch = M.clamp((a && a.chapter) || Invisible.data().chapter, 1, 3); this.i = 0;
    UI.homeButton(this); UI.add(this, { x: 1190, y: 640, r: 50, icon: 'next', color: '#38d6c3', pulse: true, onTap: () => this.next() }); this.say();
  },
  say() { const s = INVISIBLE_CHAPTERS[this.ch][this.i]; Voice.say(s.text); if (s.who === 'nahodka') Sound.purr(1.25, { dragon: 'nahodka' }); },
  next() {
    if (G.fadeDir) return;
    if (this.i < INVISIBLE_CHAPTERS[this.ch].length - 1) { this.i++; this.say(); return; }
    const d = Invisible.data(); d.pending = false; d.stage = 'seek'; S.save(); Voice.stop(); G.go('home', { planet: INVISIBLE_PLANET.id });
  },
  draw(ctx) {
    const t = G.t; World.bg(ctx, t, { planet: INVISIBLE_PLANET.id, noDecor: false });
    const lit = this.ch === 1 ? 1 : this.ch === 2 ? 3 : 5;
    Art.ell(ctx, 640, 370, 190, 160, 'rgba(20,27,69,0.68)');
    for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 7, x = 640 + Math.cos(a) * 130, y = 370 + Math.sin(a) * 100; if (i < lit) Art.roundStar(ctx, x, y, 22, ['#fff3a0','#ff9ad5','#b8fff0'][i % 3], '#35477e'); else invisibleFootprint(ctx, x, y, 0.65, '#65769b', i % 2); }
    Art.dragon(ctx, 640, 500, 0.43, { kind: 'nahodka', t, happy: this.ch === 3 }); invisibleCharacters(ctx, t, this.ch === 3);
    const s = INVISIBLE_CHAPTERS[this.ch][this.i]; invisiblePanel(ctx, s.text, s.who === 'nahodka' ? '#ff9ad5' : '#7ee8ff');
  },
};

// Финал: пять постоянно видимых признаков, затем отдельное касание укрытия Находки.
const INVISIBLE_CLUES = [
  { x: 285, y: 250, kind: 'shadow', label: 'Тень' },
  { x: 995, y: 250, kind: 'grass', label: 'Шорох' },
  { x: 275, y: 480, kind: 'print', label: 'След' },
  { x: 1005, y: 480, kind: 'sound', label: 'Тук-тук' },
  { x: 640, y: 205, kind: 'giggle', label: 'Хихиканье' },
];
G.scenes.invisibleFinale = {
  enter() {
    this.done = Invisible.data().finale; this.lit = this.done ? [0, 1, 2, 3, 4] : [];
    if (!Invisible.finalDue() && !Invisible.data().finale) { G.go('home', { planet: INVISIBLE_PLANET.id }); return; }
    UI.homeButton(this);
    this.nextBtn = UI.add(this, { x: 1190, y: 640, r: 50, icon: 'next', color: '#41d982', pulse: true, hidden: !this.done,
      onTap: () => { Voice.stop(); G.go('home', { planet: INVISIBLE_PLANET.id }); } });
    this.choiceBtns = [
      ['star', 'Звезда', 420, '#ffd23f', 'star'],
      ['rocket', 'Ракета', 640, '#ff9a70', 'route'],
      ['kosmik', 'Космик', 860, '#b07cff', 'glow'],
    ].map(c => UI.add(this, { x: c[2], y: 646, r: 40, icon: c[4], color: c[3], hidden: !this.done, onTap: () => { this.syncChoices(); Invisible.choose(c[0]); } }));
    this.syncChoices();
    Voice.say(this.done ? 'Находка найден, а Невидимия сияет! Можно выбрать, что спрячется в следующей шуточной игре: звезду, ракету или Космика.' : 'Все игры пройдены! Коснись пяти признаков Находки: тени, шороха, следа, стука и хихиканья. Порядок любой, подсказки не исчезают.');
  },
  syncChoices() {
    if (!this.choiceBtns) return;
    for (const b of this.choiceBtns) b.pulse = this.done;
  },
  down(x, y) {
    if (this.done) return;
    if (this.lit.length < INVISIBLE_CLUES.length) {
      for (let i = 0; i < INVISIBLE_CLUES.length; i++) {
        const c = INVISIBLE_CLUES[i];
        if (!this.lit.includes(i) && Math.hypot(x - c.x, y - c.y) < 82) {
          this.lit.push(i); Sound.chime(0.8 + i * 0.09); G.burst(c.x, c.y, { kind: 'star', n: 16, colors: ['#b8fff0', '#ff9ad5', '#fff3a0'], speed: 170 });
          if (this.lit.length === INVISIBLE_CLUES.length) Voice.say('Все признаки собраны! Они ведут к большому дрожащему силуэту в центре. Коснись его и скажи вместе с нами: «Находка, мы тебя нашли!»');
          return;
        }
      }
      Sound.boing(); return;
    }
    if (Math.hypot(x - 640, y - 395) < 125) {
      this.done = true; Invisible.finish(); this.nextBtn.hidden = false; for (const b of this.choiceBtns) b.hidden = false; this.syncChoices();
      Sound.magic(); Sound.win();
      for (let i = 0; i < 5; i++) setTimeout(() => G.burst(M.rnd(250, 1030), M.rnd(175, 520), { kind: 'confetti', n: 42, speed: 330 }), i * 170);
      Voice.say('Нашли! Находка, мы тебя нашли! Планета возвращает цвет, а Находка получает звание лучшего прятальщика галактики. Теперь можно выбрать, что спрячется следующим!');
    }
  },
  drawClue(ctx, c, i, on, t) {
    ctx.save(); ctx.globalAlpha = on ? 1 : 0.76;
    Art.ell(ctx, c.x, c.y, 66 + Math.sin(t * 4 + i) * 4, 66 + Math.sin(t * 4 + i) * 4, on ? 'rgba(255,243,160,0.3)' : 'rgba(126,232,255,0.14)');
    ctx.beginPath(); ctx.arc(c.x, c.y, 65, 0, Math.PI * 2); ctx.lineWidth = on ? 7 : 4; ctx.strokeStyle = on ? '#fff3a0' : '#b8fff0'; ctx.stroke();
    if (c.kind === 'shadow') { Art.ell(ctx, c.x, c.y + 9, 39, 18, '#435276', -0.25); Art.dragon(ctx, c.x - 20, c.y + 32, 0.2, { kind: 'nahodka', t }); }
    else if (c.kind === 'grass') for (let j = 0; j < 5; j++) { ctx.beginPath(); ctx.moveTo(c.x - 35 + j * 17, c.y + 32); ctx.quadraticCurveTo(c.x - 55 + j * 21 + Math.sin(t * 5 + j) * 9, c.y - 15, c.x - 30 + j * 15, c.y - 40); ctx.lineWidth = 6; ctx.strokeStyle = '#8ce6c5'; ctx.stroke(); }
    else if (c.kind === 'print') invisibleFootprint(ctx, c.x, c.y, 1.5, '#ff9ad5', false);
    else if (c.kind === 'sound') { for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.arc(c.x, c.y, 17 + j * 15 + Math.sin(t * 4) * 2, 0, Math.PI * 2); ctx.lineWidth = 4; ctx.strokeStyle = '#b8fff0'; ctx.stroke(); } UI.text(ctx, 'ТУК', c.x, c.y, 17, '#ffffff', 'center', true); }
    else { Art.sparkle(ctx, c.x - 20, c.y, 24, '#ff9ad5'); Art.sparkle(ctx, c.x + 22, c.y - 8, 19, '#fff3a0'); UI.text(ctx, 'ХИ-ХИ', c.x, c.y + 30, 14, '#ffffff', 'center', true); }
    UI.text(ctx, on ? 'Найдено!' : c.label, c.x, c.y + 88, 20, '#ffffff', 'center', true); ctx.restore();
  },
  draw(ctx) {
    const t = G.t, v = G.view, g = ctx.createLinearGradient(0, v.y0, 0, v.y1); g.addColorStop(0, '#080b2a'); g.addColorStop(1, this.done ? '#69b99f' : '#415781');
    ctx.fillStyle = g; ctx.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0); Art.stars(ctx, 2633, 150, t);
    if (this.lit.length > 1) { ctx.save(); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,243,160,0.5)'; for (let j = 1; j < this.lit.length; j++) { const a = INVISIBLE_CLUES[this.lit[j - 1]], b = INVISIBLE_CLUES[this.lit[j]]; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); } ctx.restore(); }
    for (let i = 0; i < INVISIBLE_CLUES.length; i++) this.drawClue(ctx, INVISIBLE_CLUES[i], i, this.lit.includes(i), t);
    if (this.done) {
      Invisible.planet(ctx, 640, 375, 105, t); Art.dragon(ctx, 180, 670, 0.43, { kind: 'nahodka', t, happy: true }); Art.dragon(ctx, 1080, 665, 0.4, { kind: 'kosmik', t, happy: true, flying: true, lift: 15 });
      const choice = Invisible.data().nextHide;
      if (choice) {
        ctx.save(); ctx.globalAlpha = 0.32 + Math.sin(t * 3) * 0.06;
        if (choice === 'star') Art.roundStar(ctx, 640, 370, 78, '#fff3a0', '#ffffff');
        else if (choice === 'rocket') Art.rocket(ctx, 640, 525, 0.58, { t });
        else Art.dragon(ctx, 640, 540, 0.62, { kind: 'kosmik', t, happy: true }); ctx.restore();
        UI.text(ctx, 'Шуточные прятки: контур всегда подскажет дорогу!', 640, 555, 21, '#ffffff', 'center', true);
      }
      for (const [label, x] of [['Звезда',420],['Ракета',640],['Космик',860]]) UI.text(ctx, label, x, 704, 20, '#ffffff', 'center', true);
    } else {
      const ready = this.lit.length === INVISIBLE_CLUES.length;
      ctx.save(); ctx.setLineDash([11, 10]); ctx.beginPath(); ctx.ellipse(640, 395, 105 + Math.sin(t * 4) * 5, 130 + Math.sin(t * 4) * 5, 0, 0, Math.PI * 2); ctx.lineWidth = ready ? 9 : 5; ctx.strokeStyle = ready ? '#fff3a0' : '#7f93b5'; ctx.stroke(); ctx.restore();
      Art.ell(ctx, 615, 375, 12, 18, '#d8fff4'); Art.ell(ctx, 665, 375, 12, 18, '#d8fff4'); Art.ell(ctx, 619, 379, 5, 8, '#26345f'); Art.ell(ctx, 669, 379, 5, 8, '#26345f');
      if (ready) UI.text(ctx, 'Мы тебя нашли!', 640, 555, 28, '#fff3a0', 'center', true);
    }
    const text = this.done ? 'Невидимия проявилась! Находка — лучший прятальщик галактики. Выбери следующие шуточные прятки.' : this.lit.length < 5 ? 'Найди пять признаков Находки: ' + this.lit.length + ' / 5' : 'Все признаки указывают в центр. Коснись силуэта Находки!';
    Art.rr(ctx, 155, 20, 970, 88, 30); ctx.fillStyle = 'rgba(250,253,255,0.96)'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = this.done ? '#41d982' : '#7ee8ff'; ctx.stroke(); UI.wrap(ctx, text, 640, 63, 890, 26, '#29365f', 31);
  },
};
