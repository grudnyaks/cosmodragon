// «Сердце горячей звезды»: прочная ракета, Лучик и семь потоков живого тепла.
// Отдельная история после Странницы; двенадцать основных планет не изменяются.
'use strict';

const STELLAR_CHAPTERS = [
  [],
  [
    { who: 'luchik', text: 'Видишь серую пыль над кратерами? Она не злая. Просто в ней застыло древнее звёздное эхо, и теперь тепло не может пройти к сердцу.' },
    { who: 'kosmik', text: 'А пузырь Лучика прошёл прямо сквозь пыль и донёс искру! Получается, внутри пузырей тепло не остывает.' },
    { who: 'luchik', text: 'Я раньше думал, что пузыри — только для забавы. Оказывается, они умеют сохранять самое важное!' },
  ],
  [
    { who: 'narrator', text: 'Три тепловых потока уже сияют под поверхностью. В глубине слышен тихий стук — сердце звезды отвечает на каждый тёплый пузырь.' },
    { who: 'luchik', text: 'Звезда не просит стать больше или ярче всех. Она просто хочет снова согревать свои маленькие световые сады.' },
    { who: 'luchik', text: 'Нужно открыть ещё потоки: очистить пыль, настроить хор, уравновесить тепло и защитить ростки от холодных капель.' },
  ],
  [
    { who: 'luchik', text: 'Я остался здесь один, когда световые сады заснули. Надувал пузыри, чтобы хоть что-то двигалось в тишине. А теперь у меня целая команда!' },
    { who: 'kosmik', text: 'Особенный дар нужен не для соревнования. Он помогает друзьям в тот момент, когда никто другой не знает, что делать.' },
    { who: 'luchik', text: 'Осталось совсем немного! Когда все семь потоков встретятся, мы наполним семь больших пузырей и разбудим сердце звезды.' },
  ],
];

const Stellar = {
  data() { return S.data.stellar; },
  available() { return Wanderer.data().finale; },
  count() { return STELLAR_PLANET.games.filter(g => (PS(STELLAR_PLANET.id).games[g.scene] || 0) > 0).length; },
  finalDue() { const d = this.data(); return d.launched && d.met && !d.finale && this.count() >= 7; },
  awardPart(key) {
    const d = this.data();
    if (!d.open || d.launched || d.parts >= 20 || S.data.planet === STELLAR_PLANET.id || key.startsWith('shipun')) return;
    d.parts = Math.min(20, d.parts + 1);
    d.built = d.parts === 20; d.stage = d.built ? 'ready' : 'build';
    stat('rocketParts'); S.save();
    setTimeout(() => {
      G.toast(d.built ? 'Все 20 деталей! Ракета готова!' : 'Деталь прочной ракеты: ' + d.parts + ' / 20', 'rocket');
      if (d.built) Sound.magic();
    }, 1750);
  },
  afterWin() {
    if (S.data.planet !== STELLAR_PLANET.id || this.data().finale) return;
    const d = this.data(), n = this.count(), from = G.scene;
    const chapter = n >= 5 ? 3 : n >= 3 ? 2 : n >= 1 ? 1 : 0;
    if (chapter > d.chapter) { d.chapter = chapter; d.pending = true; }
    S.save();
    G.wait(2.8, () => {
      if (G.scene !== from || this.data().finale) return;
      if (this.finalDue()) G.go('stellarFinale');
      else if (d.pending) G.go('stellarStory', { chapter: d.chapter });
    });
  },
  open() {
    const d = this.data(); if (d.open) return;
    d.open = true; d.stage = 'build'; stat('stellarOpen'); S.save();
  },
  launch() {
    const d = this.data(); if (d.parts < 20 || d.launched) return false;
    d.built = true; d.launched = true; d.stage = 'flight';
    if (!S.data.unlocked.includes(STELLAR_PLANET.id)) S.data.unlocked.push(STELLAR_PLANET.id);
    stat('stellarLaunch'); S.save(); return true;
  },
  meet() {
    const d = this.data(); d.met = true; d.stage = d.finale ? 'done' : 'warm'; if (d.finale) { d.pending = false; d.chapter = 4; } PS(STELLAR_PLANET.id).visited = true; S.save();
  },
  finish() {
    const d = this.data(); if (d.finale) return;
    d.finale = true; d.pending = false; d.stage = 'done'; d.chapter = 4;
    stat('stellarDone'); Ach.check(); S.save();
  },
  homeLine() {
    const d = this.data(), n = this.count();
    if (d.finale) return 'Звезда сияет, а световые сады проснулись! Лучик теперь пускает тёплые пузыри просто ради радости.';
    if (this.finalDue()) return 'Все семь потоков готовы! Пора наполнить большие пузыри и зажечь сердце звезды.';
    if (d.pending) return 'Лучик услышал новый стук в глубине звезды. Поговори с ним!';
    return 'Тепловых потоков восстановлено: ' + n + ' из 7. Пузыри Лучика донесут тепло сквозь звёздную пыль!';
  },
  star(ctx, x, y, r, t, bright) {
    const n = this.count(), lit = bright == null ? this.data().finale : bright;
    ctx.save();
    const glow = r * (lit ? 2.8 : 1.8) + Math.sin(t * 2.4) * r * 0.08;
    ctx.globalAlpha = lit ? 0.62 : 0.25 + n * 0.035;
    Art.ell(ctx, x, y, glow, glow); ctx.fillStyle = Art.rg(ctx, x, y, glow, lit ? '#fff7a0' : '#ff9a66', 'rgba(255,110,70,0)', 0, 0); ctx.fill();
    ctx.globalAlpha = 1;
    Art.roundStar(ctx, x, y, r * (0.82 + Math.sin(t * 3) * 0.025), lit ? '#fff3a0' : '#c96560', lit ? '#ff9a3c' : '#743453');
    Art.ell(ctx, x, y, r * 0.44, r * 0.44); ctx.fillStyle = Art.rg(ctx, x, y, r * 0.5, lit ? '#ffffff' : '#e99370', lit ? '#ffd23f' : '#8d3f55'); ctx.fill();
    if (lit) for (let i = 0; i < 5; i++) { const a = t * 0.25 + i * Math.PI * 2 / 5; Art.sparkle(ctx, x + Math.cos(a) * r * 1.45, y + Math.sin(a) * r * 1.45, r * 0.16, '#ffffff', 0.8); }
    ctx.restore();
  },
  rocket(ctx, x, y, s, o) {
    o = o || {}; const t = o.t || 0, parts = o.parts == null ? 20 : o.parts, flame = o.flame || 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round';
    if (flame) {
      ctx.save(); ctx.globalAlpha = 0.7; Art.ell(ctx, 0, 28, 75, 115 + flame * 65); ctx.fillStyle = Art.rg(ctx, 0, 70, 120, '#fff8b0', 'rgba(255,110,40,0)', 0, 0); ctx.fill(); ctx.restore();
      for (const bx of [-42, 0, 42]) { ctx.beginPath(); ctx.moveTo(bx - 14, 0); ctx.quadraticCurveTo(bx + Math.sin(t * 20 + bx) * 9, 105 + flame * 45, bx + 14, 0); ctx.fillStyle = bx ? '#ff9a3c' : '#fff3a0'; ctx.fill(); }
    }
    // Три сопла и боковые драконьи стабилизаторы.
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(side * 52, -105); ctx.lineTo(side * 118, -8); ctx.lineTo(side * 55, -28); ctx.closePath(); ctx.fillStyle = '#5d80a8'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#23385f'; ctx.stroke();
      Art.rr(ctx, side * 43 - 17, -70, 34, 74, 14); ctx.fillStyle = '#38557d'; ctx.fill(); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(0, -370); ctx.bezierCurveTo(74, -292, 85, -170, 65, -10); ctx.quadraticCurveTo(0, 28, -65, -10); ctx.bezierCurveTo(-85, -170, -74, -292, 0, -370); ctx.closePath();
    ctx.fillStyle = Art.rg(ctx, -25, -200, 240, '#f5fdff', '#597a9e'); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#23385f'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -370); ctx.bezierCurveTo(44, -323, 60, -282, 62, -245); ctx.lineTo(-62, -245); ctx.bezierCurveTo(-60, -282, -44, -323, 0, -370); ctx.fillStyle = '#ff8a4c'; ctx.fill();
    Art.ell(ctx, 0, -190, 43, 43, '#19375f'); ctx.lineWidth = 7; ctx.strokeStyle = '#7ee8ff'; ctx.stroke(); Art.ell(ctx, -10, -203, 18, 13, '#d8fbff');
    Art.roundStar(ctx, 0, -92, 26, '#ffd23f', '#23385f');
    // Двадцать силовых ячеек — каждая реально соответствует заработанной детали.
    for (let i = 0; i < 20; i++) {
      const col = i % 4, row = (i / 4) | 0, px = -48 + col * 32, py = -292 + row * 53;
      const on = i < parts;
      Art.ell(ctx, px, py, 9, 9, on ? ['#ffd23f', '#7ee8ff', '#ff9a70', '#b8fff0'][col] : 'rgba(24,43,75,0.48)');
      ctx.lineWidth = 2; ctx.strokeStyle = on ? '#ffffff' : '#8ca3ba'; ctx.stroke();
      if (on && i === parts - 1) Art.sparkle(ctx, px, py, 16, '#ffffff', 0.8);
    }
    ctx.restore();
  },
  core(ctx, x, y, s, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    Art.rr(ctx, -110, -190, 220, 190, 42); ctx.fillStyle = '#623659'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#ffb36a'; ctx.stroke();
    Art.ell(ctx, 0, -105, 72, 72, '#2a214b');
    this.star(ctx, 0, -105, 50, t);
    for (let i = 0; i < 7; i++) { const a = -Math.PI + i * Math.PI / 6; Art.ell(ctx, Math.cos(a) * 88, -94 + Math.sin(a) * 72, 8, 8, i < this.count() ? '#fff3a0' : '#81516d'); }
    Art.bubble(ctx, 66, -184 + Math.sin(t * 2) * 8, 18, t); ctx.restore();
  },
};

// Поверхность звезды постепенно теплеет; после финала остаётся золотой световой сад.
(function () {
  const oldBg = World.bg;
  World.bg = function (ctx, t, opt) {
    opt = opt || {};
    const pd = PLANET_BY_ID[opt.planet || S.data.planet];
    if (!pd || pd.id !== STELLAR_PLANET.id) return oldBg.call(World, ctx, t, opt);
    const v = G.view, n = Stellar.count(), done = Stellar.data().finale;
    const g = ctx.createLinearGradient(0, v.y0, 0, v.y1);
    g.addColorStop(0, done ? '#3c2469' : '#160d35'); g.addColorStop(0.55, done ? '#d86267' : '#6c285d'); g.addColorStop(1, done ? '#ffc76b' : '#c65d58');
    ctx.fillStyle = g; ctx.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0); Art.stars(ctx, 2077, 110, t, 360);
    Stellar.star(ctx, 1030, 175, done ? 82 : 58 + n * 2, t, done);
    World.ridge(ctx, 475, 0.009, 34, pd.mount2, 1, false); World.ridge(ctx, 535, 0.013, 25, pd.mount, 1, false);
    World.ground(ctx, World.GROUND, t, pd.ground, pd.id);
    if (!opt.noDecor) for (let i = 0; i < 7; i++) {
      const x = 85 + i * 184, y = 592 + (i % 2) * 28, on = done || i < n;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - 14, y - 62, x + 4, y - 103); ctx.lineWidth = 7; ctx.strokeStyle = on ? '#ffe08a' : '#77415f'; ctx.stroke();
      Art.roundStar(ctx, x + 4, y - 112, on ? 24 + Math.sin(t * 2 + i) * 2 : 17, on ? ['#fff3a0', '#7ee8ff', '#ff9ad5'][i % 3] : '#78526b', '#62334f');
      if (on) Art.bubble(ctx, x + 30, y - 150 - (t * 15 + i * 27) % 90, 9 + i % 3 * 3, t + i);
    }
    // Пыль не исчезает мгновенно: по мере побед её становится меньше.
    ctx.save(); ctx.globalAlpha = done ? 0.08 : Math.max(0.12, 0.48 - n * 0.05); ctx.fillStyle = '#d9c1d8';
    for (let i = 0; i < 36; i++) { const x = (i * 173 + 41) % 1280, y = 190 + (i * 67) % 340; Art.ell(ctx, x + Math.sin(t + i) * 9, y, 3 + i % 4, 3 + i % 4); }
    ctx.restore();
  };
})();

function stellarPanel(ctx, text, color) {
  Art.rr(ctx, 110, 22, 1060, 136, 30); ctx.fillStyle = 'rgba(255,252,238,0.96)'; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = color || '#ffb45e'; ctx.stroke(); UI.wrap(ctx, text, 640, 90, 970, 28, '#4b2858', 35);
}
function stellarCharacters(ctx, t, happy) {
  Art.dragon(ctx, 265, 665, 0.72, { kind: 'luchik', t, happy, fire: happy ? 0.8 : 0, look: 1 });
  Art.dragon(ctx, 1030, 660, 0.58, { kind: 'kosmik', t, happy: true, flying: true, lift: 40 + Math.sin(t * 2) * 12, look: -1 });
}

G.scenes.stellarAwaken = {
  enter() {
    if (!Stellar.available()) { G.go('map'); return; }
    if (Stellar.data().open) { G.go('stellarWorkshop'); return; }
    this.i = 0;
    this.lines = [
      'Навигационная сеть Странницы поймала очень слабый сигнал. Далёкая горячая звезда остывает, а её обычный свет едва пробивается сквозь серую пыль.',
      'Космонавт готов лететь на помощь, но Космик предупреждает: рядом со звездой обычная обшивка станет слишком горячей. Нужна особо прочная ракета!',
      'Все драконы приносят свои идеи: огненную защиту, ледяное охлаждение, звёздные ребра и мягкие силовые пузыри. Конструкция получится только вместе.',
      'В мастерской двадцать пустых силовых ячеек. Побеждай в любых обычных играх на любых открытых планетах: каждая победа добавит одну деталь. Повторять любимые игры можно!',
    ];
    UI.homeButton(this);
    UI.add(this, { x: 1190, y: 640, r: 50, icon: 'next', color: '#ff9a3c', pulse: true, onTap: () => this.next() });
    this.say();
  },
  say() { Voice.say(this.lines[this.i]); },
  next() {
    if (G.fadeDir) return;
    if (this.i < this.lines.length - 1) { this.i++; this.say(); return; }
    Stellar.open(); Voice.stop(); G.go('stellarWorkshop');
  },
  draw(ctx) {
    const t = G.t, v = G.view, g = ctx.createLinearGradient(0, v.y0, 0, v.y1); g.addColorStop(0, '#080725'); g.addColorStop(1, '#55234f');
    ctx.fillStyle = g; ctx.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0); Art.stars(ctx, 2080, 180, t);
    if (this.i === 0) {
      Stellar.star(ctx, 720, 390, 115, t, false);
      Art.dragon(ctx, 250, 665, 0.55, { kind: 'rul', t, look: 1 }); Art.dragon(ctx, 1050, 660, 0.55, { kind: 'kosmik', t, flying: true, lift: 25, look: -1 });
    } else {
      Stellar.rocket(ctx, 680, 625, 1.02, { t, parts: this.i === 1 ? 0 : this.i === 2 ? 12 : 0 });
      Art.astronaut(ctx, 330, 640, 0.95, { t, anim: 'wave', at: t });
      Art.dragon(ctx, 1040, 665, 0.56, { kind: 'kosmik', t, happy: this.i > 1 });
      if (this.i === 2) { Art.dragon(ctx, 130, 680, 0.36, { kind: 'ugolek', t }); Art.dragon(ctx, 1160, 680, 0.35, { kind: 'snezhok', t }); }
    }
    stellarPanel(ctx, this.lines[this.i], this.i === 3 ? '#ffd23f' : '#ff9a70');
  },
};

G.scenes.stellarWorkshop = {
  enter() {
    if (!Stellar.data().open) { G.go('map'); return; }
    const d = Stellar.data();
    if (d.launched) { G.go('map', { reveal: STELLAR_PLANET.id }); return; }
    UI.homeButton(this);
    this.action = UI.add(this, { x: 640, y: 665, w: 570, h: 76, icon: d.built ? 'rocket' : 'galaxy', iconX: -235,
      label: d.built ? 'Запустить прочную ракету!' : 'Играть за детали: ' + d.parts + ' / 20', fontSize: 29, color: d.built ? '#ff8a3c' : '#8f6cf2', pulse: true,
      onTap: () => {
        if (!Stellar.data().built) { Voice.stop(); G.go('map'); return; }
        if (Stellar.launch()) { Voice.stop(); G.go('stellarLaunch'); }
      } });
    Voice.say(d.built ? 'Все двадцать деталей на месте! Драконы проверили каждую силовую ячейку. Можно запускать ракету!' : 'Здесь строится прочная ракета. Собрано деталей: ' + d.parts + ' из 20. Победа в любой обычной игре добавит ещё одну!');
  },
  down(x, y) {
    if (Stellar.data().built || y < 205 || y > 600) return;
    Voice.say('Эта силовая ячейка ждёт деталь. Выбери любую игру на открытой планете — после победы деталь появится здесь!');
  },
  draw(ctx) {
    const t = G.t, d = Stellar.data(), v = G.view, g = ctx.createLinearGradient(0, v.y0, 0, v.y1); g.addColorStop(0, '#142344'); g.addColorStop(1, '#604467');
    ctx.fillStyle = g; ctx.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0);
    // Леса мастерской и огни драконьих инструментов.
    ctx.lineWidth = 8; ctx.strokeStyle = '#385777';
    for (const x of [330, 950]) { ctx.beginPath(); ctx.moveTo(x, 190); ctx.lineTo(x, 635); ctx.stroke(); for (let y = 240; y < 610; y += 80) { ctx.beginPath(); ctx.moveTo(x - 70, y); ctx.lineTo(x + 70, y); ctx.stroke(); } }
    Stellar.rocket(ctx, 640, 602, 1.03, { t, parts: d.parts });
    Art.astronaut(ctx, 240, 620, 0.86, { t, anim: d.built ? 'cheer' : 'wave', at: t });
    Art.dragon(ctx, 1040, 635, 0.47, { kind: 'vintik', t, happy: d.built });
    Art.dragon(ctx, 1110, 655, 0.38, { kind: 'ugolek', t, happy: d.built, fire: d.parts > 0 && Math.sin(t * 5) > 0.5 ? 0.35 : 0 });
    Art.dragon(ctx, 115, 655, 0.39, { kind: 'snezhok', t, happy: d.built });
    Art.dragon(ctx, 890, 670, 0.34, { kind: 'kosmik', t, happy: true, flying: true, lift: 18 });
    UI.text(ctx, 'Мастерская драконьей ракеты', 640, 52, 39, '#fff3c0', 'center', true);
    UI.text(ctx, 'Прочность: ' + d.parts + ' / 20', 640, 102, 30, d.built ? '#b8fff0' : '#ffd6f0', 'center', true);
    if (!d.built) {
      Art.rr(ctx, 370, 126, 540, 46, 23); ctx.fillStyle = 'rgba(20,25,60,0.72)'; ctx.fill();
      UI.text(ctx, '1 победа = 1 деталь • любимые игры можно повторять', 640, 150, 21, '#ffffff', 'center', false);
    }
  },
};

G.scenes.stellarLaunch = {
  enter() {
    if (!Stellar.data().launched) { G.go('stellarWorkshop'); return; }
    this.rk = { y: 650, flame: 0 }; this.phase = 0; this.k = 0;
    UI.homeButton(this);
    this.nextBtn = UI.add(this, { x: 640, y: 640, w: 520, h: 76, label: 'Открыть звёздное поле', icon: 'galaxy', iconX: -205, fontSize: 30, color: '#ff9a3c', pulse: true, hidden: true,
      onTap: () => { Voice.stop(); G.go('map', { reveal: STELLAR_PLANET.id }); } });
    Voice.say('Три! Два! Один! Драконья ракета, вперёд к горячей звезде!');
    G.wait(0.8, () => {
      if (G.scene !== this) return; this.phase = 1; this.rk.flame = 1; Sound.rumble(2.8); Sound.whoosh();
      G.tween(this.rk, { y: -340 }, 3.1, x => x * x, () => { if (G.scene !== this) return; this.phase = 2; this.nextBtn.hidden = false; Sound.magic(); Voice.say('Курс проложен! Карта расширилась: справа появилось новое звёздное поле и яркая цель перелёта.'); });
    });
  },
  draw(ctx) {
    const t = G.t, v = G.view, g = ctx.createLinearGradient(0, v.y0, 0, v.y1); g.addColorStop(0, '#05051f'); g.addColorStop(1, '#562345');
    ctx.fillStyle = g; ctx.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0); Art.stars(ctx, 2091, 190, t);
    if (this.phase < 2) {
      Art.planet(ctx, 210, 570, 160, '#76c9a0', '#31527c', '#ffffff');
      Stellar.rocket(ctx, 640, this.rk.y, 1.05, { t, parts: 20, flame: this.rk.flame });
      if (this.phase === 1) for (let i = 0; i < 5; i++) Art.ell(ctx, 510 + i * 65, 650, 42 + Math.sin(t * 4 + i) * 8, 20, 'rgba(255,240,230,0.5)');
    } else {
      Stellar.star(ctx, 760, 370, 130, t, true);
      ctx.save(); ctx.setLineDash([12, 14]); ctx.beginPath(); ctx.moveTo(190, 530); ctx.quadraticCurveTo(440, 160, 680, 330); ctx.lineWidth = 5; ctx.strokeStyle = '#ffd9a0'; ctx.stroke(); ctx.restore();
      Stellar.rocket(ctx, 210, 540, 0.36, { t, parts: 20, flame: 1 });
    }
    stellarPanel(ctx, this.phase === 2 ? 'Новое звёздное поле открыто! Нажми кнопку, затем коснись яркой звезды на карте.' : 'Двадцать деталей держат корпус. Драконы летят рядом и помогают ракете сохранять курс!', '#ffd23f');
  },
};

G.scenes.stellarIntro = {
  enter() {
    if (!Stellar.data().launched) { G.go('map'); return; }
    this.i = 0;
    this.lines = [
      { who: 'narrator', text: 'Прочная ракета мягко опускается на тёплую поверхность. Но небо вокруг тёмное, световые цветы закрыты, а над кратерами медленно кружится холодная звёздная пыль.' },
      { who: 'luchik', text: 'Привет! Я Лучик. Я не дышу огнём — я выпускаю мыльные пузыри. Смотри: в каждом может спрятаться маленькая искорка!' },
      { who: 'narrator', text: 'Лучик пускает пузырь. Тот проходит сквозь серую пыль, не лопается и доносит тёплый огонёк до самого кратера. На секунду в глубине вспыхивает золотой свет.' },
      { who: 'luchik', text: 'Сердце нашей звезды почти остыло. Обычный жар застревает в пыли, а мои пузыри умеют переносить живое тепло. Только одному мне не хватает сил.' },
      { who: 'luchik', text: 'Поможешь? Сыграй в семь звёздных игр. Каждая откроет свой поток тепла. А когда все потоки встретятся, мы вместе снова зажжём звезду!' },
    ];
    UI.homeButton(this);
    UI.add(this, { x: 1190, y: 640, r: 50, icon: 'next', color: '#ff9a3c', pulse: true, onTap: () => this.next() }); this.say();
  },
  say() { const s = this.lines[this.i]; Voice.say(s.text); if (s.who === 'luchik') Sound.purr(1.25, { dragon: 'luchik' }); },
  next() {
    if (G.fadeDir) return;
    if (this.i < this.lines.length - 1) { this.i++; this.say(); return; }
    Stellar.meet(); Voice.stop(); G.go('home', { planet: STELLAR_PLANET.id });
  },
  draw(ctx) {
    const t = G.t; World.bg(ctx, t, { planet: STELLAR_PLANET.id, noDecor: false });
    if (this.i === 0) Stellar.rocket(ctx, 165, 640, 0.58, { t, parts: 20 });
    else if (this.i === 2) {
      Art.bubble(ctx, 640, 350, 58 + Math.sin(t * 3) * 5, t); Art.roundStar(ctx, 640, 350, 19, '#fff3a0', '#ff9a3c');
      ctx.save(); ctx.setLineDash([9, 11]); ctx.beginPath(); ctx.moveTo(400, 480); ctx.quadraticCurveTo(590, 170, 820, 500); ctx.lineWidth = 4; ctx.strokeStyle = '#fff3a0'; ctx.stroke(); ctx.restore();
    }
    stellarCharacters(ctx, t, this.i >= 4); stellarPanel(ctx, this.lines[this.i].text, this.lines[this.i].who === 'luchik' ? '#7ee8ff' : '#ffb45e');
  },
};

G.scenes.stellarStory = {
  enter(a) {
    this.ch = M.clamp((a && a.chapter) || Stellar.data().chapter, 1, 3); this.i = 0;
    UI.homeButton(this); UI.add(this, { x: 1190, y: 640, r: 50, icon: 'next', color: '#ff9a3c', pulse: true, onTap: () => this.next() }); this.say();
  },
  say() { const s = STELLAR_CHAPTERS[this.ch][this.i]; Voice.say(s.text); if (s.who === 'luchik') Sound.purr(1.2, { dragon: 'luchik' }); },
  next() {
    if (G.fadeDir) return;
    if (this.i < STELLAR_CHAPTERS[this.ch].length - 1) { this.i++; this.say(); return; }
    const d = Stellar.data(); d.pending = false; d.stage = 'warm'; S.save(); Voice.stop(); G.go('home', { planet: STELLAR_PLANET.id });
  },
  draw(ctx) {
    const t = G.t; World.bg(ctx, t, { planet: STELLAR_PLANET.id, noDecor: false });
    Art.ell(ctx, 640, 365, 180, 150, 'rgba(50,24,75,0.75)');
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + i * Math.PI * 2 / 7, x = 640 + Math.cos(a) * 125, y = 365 + Math.sin(a) * 102, on = i < (this.ch === 1 ? 1 : this.ch === 2 ? 3 : 5);
      Art.bubble(ctx, x, y, 24, t + i); if (on) Art.roundStar(ctx, x, y, 13, '#fff3a0', '#ff9a3c');
    }
    Stellar.star(ctx, 640, 365, 54, t, false); stellarCharacters(ctx, t, this.ch === 3);
    const s = STELLAR_CHAPTERS[this.ch][this.i]; stellarPanel(ctx, s.text, s.who === 'luchik' ? '#7ee8ff' : '#ffb45e');
  },
};

// Финал не засчитывается автоматически: семь пузырей и сердце включает сам ребёнок.
G.scenes.stellarFinale = {
  enter() {
    if (!Stellar.finalDue() && !Stellar.data().finale) { G.go('home', { planet: STELLAR_PLANET.id }); return; }
    this.done = Stellar.data().finale; this.lit = this.done ? [0, 1, 2, 3, 4, 5, 6] : [];
    UI.homeButton(this);
    this.nextBtn = UI.add(this, { x: 1190, y: 640, r: 50, icon: 'next', color: '#41d982', pulse: true, hidden: !this.done,
      onTap: () => { Voice.stop(); G.go('home', { planet: STELLAR_PLANET.id }); } });
    this.gardenBtn = UI.add(this, { x: 640, y: 640, w: 330, h: 68, label: 'В световой сад', icon: 'glow', iconX: -132, fontSize: 25, color: '#41d982', pulse: true, hidden: !this.done,
      onTap: () => { Voice.stop(); G.go('lightGarden'); } });
    Voice.say(this.done ? 'Сердце звезды горит! Световые сады проснулись, а Лучик больше не один.' : 'Семь тепловых потоков готовы! Коснись каждого большого пузыря, чтобы наполнить его живым теплом.');
  },
  node(i) { const a = -Math.PI / 2 + i * Math.PI * 2 / 7; return [640 + Math.cos(a) * 375, 385 + Math.sin(a) * 205]; },
  down(x, y) {
    if (this.done) return;
    if (this.lit.length < 7) {
      for (let i = 0; i < 7; i++) {
        const p = this.node(i);
        if (!this.lit.includes(i) && Math.hypot(x - p[0], y - p[1]) < 66) {
          this.lit.push(i); Sound.chime(0.8 + i * 0.07); G.burst(p[0], p[1], { kind: 'star', n: 18, colors: ['#fff3a0', '#7ee8ff', '#ff9ad5'], speed: 180 });
          if (this.lit.length === 7) Voice.say('Все семь пузырей полны тепла! Теперь коснись золотого сердца в центре и зажги звезду!');
          return;
        }
      }
    } else if (Math.hypot(x - 640, y - 385) < 100) {
      this.done = true; Stellar.finish(); this.nextBtn.hidden = false; this.gardenBtn.hidden = false; Sound.magic(); Sound.win();
      for (let i = 0; i < 5; i++) setTimeout(() => G.burst(M.rnd(240, 1040), M.rnd(160, 500), { kind: 'confetti', n: 45, speed: 320 }), i * 180);
      Voice.say('Получилось! Живое тепло прошло сквозь пыль, и сердце звезды снова зажглось! Лучик согревает световые сады и празднует вместе с новыми друзьями!');
    }
  },
  draw(ctx) {
    const t = G.t, v = G.view, g = ctx.createLinearGradient(0, v.y0, 0, v.y1); g.addColorStop(0, '#10092e'); g.addColorStop(1, this.done ? '#e6855d' : '#5e2a58');
    ctx.fillStyle = g; ctx.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0); Art.stars(ctx, 2094, 170, t);
    if (this.lit.length > 1) {
      ctx.save(); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,235,150,0.6)';
      for (let j = 1; j < this.lit.length; j++) { const a = this.node(this.lit[j - 1]), b = this.node(this.lit[j]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
      if (this.lit.length === 7) { const a = this.node(this.lit[6]), b = this.node(this.lit[0]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
      ctx.restore();
    }
    Stellar.star(ctx, 640, 385, this.done ? 115 : 78, t, this.done);
    if (this.lit.length === 7 && !this.done) { ctx.beginPath(); ctx.arc(640, 385, 105 + Math.sin(t * 5) * 7, 0, Math.PI * 2); ctx.lineWidth = 7; ctx.strokeStyle = '#ffffff'; ctx.stroke(); UI.text(ctx, 'Зажги!', 640, 510, 26, '#fff3a0', 'center', true); }
    for (let i = 0; i < 7; i++) {
      const p = this.node(i), on = this.lit.includes(i);
      if (!on || !this.done) Art.bubble(ctx, p[0], p[1], on ? 48 + Math.sin(t * 4 + i) * 3 : 39, t + i);
      if (on) Art.roundStar(ctx, p[0], p[1], 24, '#fff3a0', '#ff8a3c');
      else UI.text(ctx, String(i + 1), p[0], p[1], 24, '#ffffff', 'center', true);
    }
    Art.dragon(ctx, 155, 690, 0.43, { kind: 'luchik', t, happy: this.done, fire: this.done ? 0.8 : 0 });
    Art.dragon(ctx, 1100, 690, 0.4, { kind: 'kosmik', t, happy: true, flying: true, lift: 20 });
    const text = this.done ? 'Звезда сияет! Лучик и световые сады спасены.' : this.lit.length < 7 ? 'Наполни пузыри теплом: ' + this.lit.length + ' / 7' : 'Теперь коснись золотого сердца в центре!';
    Art.rr(ctx, 180, 22, 920, 82, 30); ctx.fillStyle = 'rgba(255,252,238,0.96)'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = this.done ? '#41d982' : '#ffb45e'; ctx.stroke();
    UI.wrap(ctx, text, 640, 62, 840, 28, '#4b2858', 34);
  },
};
