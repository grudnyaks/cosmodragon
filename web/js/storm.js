// «Цветляндия»: Ягодка, малиновый куст и огромная туча Грозовик.
// Отдельная история после Зазеркалья; двенадцать основных маяков не изменяются.
'use strict';

const STORM_CHAPTERS = [
  [],
  [
    { who: 'yagodka', text: 'Спасибо! Ты защитил мой малиновый куст. Я Ягодка — последний дракончик, которого Грозовик ещё не унёс.' },
    { who: 'storm', text: 'Гр-р-ромко получилось! Но я вернусь. Мне так нужны друзья в моём облачном дворце!' },
    { who: 'yagodka', text: 'Лютик, Василёк, Мята и Пион наверняка там совсем одни. Почему он не может просто прилететь в гости?' },
  ],
  [
    { who: 'storm', text: 'Опять не вышло! Я только хотел, чтобы маленькие дракончики остались со мной и никуда не улетали.' },
    { who: 'yagodka', text: 'Но друзья не живут взаперти! С ними играют, слушают их и спрашивают, чего они хотят.' },
    { who: 'narrator', text: 'Грозовик вдруг стал тише. Сквозь тучу пробилась маленькая радуга — кажется, он задумался.' },
  ],
  [
    { who: 'storm', text: 'В моём дворце дракончики не смеются… Они зовут домой. Я слышу, но боюсь: если всех верну, никто меня не простит.' },
    { who: 'yagodka', text: 'Сначала верни их. А мы скажем, как помочь Цветляндии и стать настоящим другом!' },
    { who: 'narrator', text: 'Осталось зажечь последние цветочные искры. Тогда Грозовик наберётся смелости всё исправить.' },
  ],
  [
    { who: 'storm', text: 'Ягодка, прости меня. И вы, дракончики в моём дворце, простите! Я украл вас, потому что чувствовал себя одиноким. Это нехорошо.' },
    { who: 'yagodka', text: 'Мы рады, что ты всё понял. Открой дворец и верни всех домой. А потом приходи играть — без грозы и похищений!' },
    { who: 'storm', text: 'Я всё верну! И больше никогда не буду забирать друзей силой. Смотрите: мой гром становится нежным дождём!' },
  ],
];

const Storm = {
  data() { return S.data.storm; },
  available() { return Mirror.data().finale; },
  mapPlanets() {
    const list = Mirror.mapPlanets();
    return this.data().open ? list.concat([STORM_PLANET]) : list;
  },
  count() { return STORM_PLANET.games.filter(g => (PS(STORM_PLANET.id).games[g.scene] || 0) > 0).length; },
  battleTarget() { const n = this.count(); return n >= 5 ? 3 : n >= 3 ? 2 : n >= 1 ? 1 : 0; },
  due() { const d = this.data(); return d.open && d.met && !d.finale && d.battles < this.battleTarget(); },
  finalDue() { const d = this.data(); return d.open && d.met && !d.finale && d.battles >= 3 && this.count() >= 7; },
  afterWin() {
    if (S.data.planet !== STORM_PLANET.id || this.data().finale) return;
    const d = this.data(), from = G.scene;
    if (this.due()) { d.pending = true; S.save(); }
    G.wait(2.8, () => {
      if (G.scene !== from || this.data().finale) return;
      if (this.due()) G.go('stormBattle', { round: this.data().battles + 1 });
      else if (this.finalDue()) G.go('stormStory', { chapter: 4 });
    });
  },
  open() {
    const d = this.data(); d.open = true; d.stage = 'open';
    if (!S.data.unlocked.includes(STORM_PLANET.id)) S.data.unlocked.push(STORM_PLANET.id);
    stat('stormOpen'); S.save();
  },
  meet() {
    const d = this.data(); d.met = true; d.stage = d.finale ? 'done' : 'protect'; if (d.finale) { d.friend = true; d.pending = false; d.chapter = 5; } PS(STORM_PLANET.id).visited = true; S.save();
  },
  protect(round) {
    const d = this.data();
    if (round <= d.battles) return;
    d.battles = round; d.pending = false; d.chapter = Math.max(d.chapter, round); stat('stormProtect'); S.save();
  },
  finish() {
    const d = this.data(); if (d.finale) return;
    d.finale = true; d.friend = true; d.pending = false; d.stage = 'done'; d.chapter = 5;
    stat('stormDone'); S.save();
  },
  homeLine() {
    const d = this.data(), n = this.count();
    if (d.finale) return 'Все дракончики дома! Доброе облако Грозовик теперь поливает цветы и играет с нами.';
    if (this.finalDue()) return 'Грозовик готов всё исправить! Поговори с Ягодкой и помоги вернуть дракончиков.';
    if (this.due()) return 'Грозовик возвращается! Не дай туче добраться до Ягодки и малинового куста!';
    if (!n) return 'Ягодка прячется в малиновом кусте. Играй в цветочные игры — скоро появится Грозовик!';
    return 'Ягодка защищён. Открыто игр: ' + n + ' из 7. Победы в трёх стычках: ' + d.battles + ' из 3.';
  },
  bushLine() {
    if (this.data().finale) return 'В малиновом кусте теперь устраиваются праздники! Ягодка больше не прячется.';
    return 'Шурш-шурш! Ягодка спрятался среди малиновых ягод. Я его защищу!';
  },
  // Общая механика цветочной игры и третьей защиты: переносим капли росы по цвету.
  dewInit(sc, count) {
    sc.dewGoal = count; sc.dewHeld = null;
    sc.dew = Array.from({ length: count }, (_, i) => {
      const x = 330 + (i % 4) * 190, y = 245 + Math.floor(i / 4) * 120;
      return { c: i % 4, homeX: x, homeY: y, x, y, done: false };
    });
  },
  dewDown(sc, x, y) {
    if (sc.dewHeld) return;
    for (let i = sc.dew.length - 1; i >= 0; i--) {
      const d = sc.dew[i];
      if (!d.done && Math.hypot(x - d.x, y - d.y) < 52) { sc.dewHeld = d; d.x = x; d.y = y; Sound.pop(1.1); return; }
    }
  },
  dewMove(sc, x, y) { if (sc.dewHeld) { sc.dewHeld.x = x; sc.dewHeld.y = y; } },
  dewUp(sc, x, y) {
    const d = sc.dewHeld; if (!d || sc.won) return;
    d.x = x; d.y = y; sc.dewHeld = null;
    let target = -1;
    for (let i = 0; i < 4; i++) if (Math.hypot(x - (370 + i * 180), y - 540) < 82) target = i;
    if (target === d.c) {
      d.done = true; sc.score = sc.dew.filter(v => v.done).length;
      Sound.chime(0.9 + sc.score * 0.06); G.burst(x, y, { kind: 'star', n: 12, colors: ['#ffffff', '#fff3a0'], speed: 150 });
      if (sc.score >= sc.dewGoal) sc.dewComplete();
      return;
    }
    if (target >= 0) { Sound.boing(); Voice.say('Этот цветок другого цвета. Попробуй ещё раз — капля вернётся на место!'); }
    d.x = d.homeX; d.y = d.homeY;
  },
  dewRender(ctx, sc, t) {
    const colors = ['#ff7eb6', '#ffd23f', '#7ee8ff', '#b07cff'];
    for (let i = 0; i < 4; i++) {
      const x = 370 + i * 180, y = 540, active = sc.dewHeld && sc.dewHeld.c === i;
      if (active) { ctx.beginPath(); ctx.arc(x, y, 78 + Math.sin(t * 5) * 4, 0, Math.PI * 2); ctx.lineWidth = 6; ctx.strokeStyle = '#ffffff'; ctx.stroke(); }
      for (let p = 0; p < 6; p++) { const a = p * Math.PI / 3; Art.ell(ctx, x + Math.cos(a) * 31, y + Math.sin(a) * 31, 29, 29, colors[i]); }
      Art.ell(ctx, x, y, 22, 22, '#fff3a0');
      const n = sc.dew.filter(d => d.done && d.c === i).length;
      if (n) UI.text(ctx, '× ' + n, x, y + 79, 22, '#ffffff', 'center', true);
    }
    for (const d of sc.dew) {
      if (d.done) continue;
      ctx.save(); ctx.translate(d.x, d.y); if (sc.dewHeld === d) ctx.scale(1.15, 1.15);
      ctx.beginPath(); ctx.moveTo(0, -31); ctx.bezierCurveTo(13, -10, 28, 3, 24, 20); ctx.bezierCurveTo(19, 43, -19, 43, -24, 20); ctx.bezierCurveTo(-28, 3, -13, -10, 0, -31);
      ctx.fillStyle = colors[d.c]; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#ffffff'; ctx.stroke();
      Art.ell(ctx, -8, 8, 6, 10, 'rgba(255,255,255,0.65)'); ctx.restore();
    }
  },
  cloud(ctx, x, y, s, t, o) {
    o = o || {};
    const kind = o.kind != null ? o.kind : this.data().friend, talk = o.talk || false;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const wob = Math.sin(t * 1.8) * 4;
    if (kind) {
      ctx.save(); ctx.globalAlpha = 0.25 + Math.sin(t * 3) * 0.08; Art.ell(ctx, 0, 10, 190, 120); ctx.fillStyle = Art.rg(ctx, 0, 10, 190, '#fffbd0', 'rgba(255,255,255,0)', 0, 0); ctx.fill(); ctx.restore();
    }
    const puffs = [[-105, 15, 65], [-58, -30, 80], [10, -48 + wob, 94], [85, -22, 78], [125, 28, 58], [30, 30, 105], [-65, 42, 82]];
    for (const [px, py, r] of puffs) {
      Art.ell(ctx, px, py + 6, r, r * 0.72, kind ? '#a8c8e8' : '#211a46');
      Art.ell(ctx, px, py, r, r * 0.72); ctx.fillStyle = Art.rg(ctx, px, py, r * 1.15, kind ? '#ffffff' : '#71668f', kind ? '#d8f4ff' : '#332a58', -0.3, -0.35); ctx.fill();
    }
    const eyeY = -12;
    for (const side of [-1, 1]) {
      Art.ell(ctx, side * 42, eyeY, 22, kind ? 25 : 20, '#ffffff');
      Art.ell(ctx, side * 42 + (o.look || 0) * 5, eyeY + 4, 9, 12, kind ? '#4a86b8' : '#39205f');
      Art.ell(ctx, side * 42 - 3, eyeY, 3, 4, '#ffffff');
      ctx.beginPath(); ctx.moveTo(side * 65, eyeY - 34); ctx.lineTo(side * 23, eyeY - (kind ? 39 : 26)); ctx.lineWidth = 8; ctx.strokeStyle = kind ? '#6a7fa8' : '#211a46'; ctx.stroke();
    }
    if (kind || o.sorry) {
      ctx.beginPath(); ctx.arc(0, 32, 30, kind ? 0.15 : Math.PI + 0.2, kind ? Math.PI - 0.15 : Math.PI * 2 - 0.2); ctx.lineWidth = 7; ctx.strokeStyle = '#39254f'; ctx.stroke();
    } else {
      Art.ell(ctx, 0, 35, 34, talk ? 22 : 12, '#281337'); Art.ell(ctx, 0, 43, 17, 6, '#c878a8');
    }
    if (!kind) for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(side * 90, 65); ctx.lineTo(side * 72, 112); ctx.lineTo(side * 95, 105); ctx.lineTo(side * 78, 148); ctx.lineWidth = 8; ctx.strokeStyle = '#b9a8ff'; ctx.stroke();
    } else for (let i = 0; i < 4; i++) Art.heart(ctx, -90 + i * 60, 90 + Math.sin(t * 3 + i) * 10, 18, ['#ff7eb6', '#ffd23f', '#7ee8ff', '#b07cff'][i]);
    ctx.restore();
  },
  bush(ctx, x, y, s, t, hidden) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(-12, 15); ctx.quadraticCurveTo(-20, -85, 0, -150); ctx.moveTo(8, 12); ctx.quadraticCurveTo(25, -80, 50, -125); ctx.lineWidth = 12; ctx.strokeStyle = '#326b45'; ctx.stroke();
    const puffs = [[-65,-45,55],[-35,-105,62],[25,-120,65],[72,-65,58],[10,-50,78],[-70,5,48],[65,5,50]];
    for (const [px, py, r] of puffs) {
      Art.ell(ctx, px, py, r, r * 0.78, '#214f42');
      Art.ell(ctx, px - 3, py - 5, r - 5, r * 0.72); ctx.fillStyle = Art.rg(ctx, px, py, r, '#9bec88', '#37965c', -0.3, -0.4); ctx.fill();
    }
    const berries = [[-70,-60],[-35,-115],[5,-80],[40,-130],[72,-72],[25,-30],[-45,-20],[70,-5],[-5,-145]];
    for (const [bx, by] of berries) {
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; Art.ell(ctx, bx + Math.cos(a) * 8, by + Math.sin(a) * 8, 7, 7, i % 2 ? '#ff4f88' : '#d92e69'); }
      Art.ell(ctx, bx - 3, by - 4, 3, 3, '#ffc0d8');
    }
    if (hidden) {
      Art.ell(ctx, -16, -55, 11, 15, '#ffffff'); Art.ell(ctx, 16, -55, 11, 15, '#ffffff');
      Art.ell(ctx, -13 + Math.sin(t * 2) * 2, -51, 5, 8, '#4a2048'); Art.ell(ctx, 19 + Math.sin(t * 2) * 2, -51, 5, 8, '#4a2048');
    }
    ctx.restore();
  },
};

// Цветочный мир: радуга, округлые холмы, цветы и солнечные блики.
(function () {
  const oldBg = World.bg;
  World.bg = function (ctx, t, opt) {
    opt = opt || {};
    const pd = PLANET_BY_ID[opt.planet || S.data.planet];
    if (!pd || pd.id !== STORM_PLANET.id) return oldBg.call(World, ctx, t, opt);
    const v = G.view, good = Storm.data().friend;
    const sky = ctx.createLinearGradient(0, v.y0, 0, World.GROUND);
    sky.addColorStop(0, good ? '#477fd0' : '#39246f'); sky.addColorStop(0.58, good ? '#8dd8f0' : '#8a68d8'); sky.addColorStop(1, '#ffd0e8');
    ctx.fillStyle = sky; ctx.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0);
    Art.stars(ctx, 812, good ? 45 : 90, t, 390);
    World.rays(ctx, 1040, 125, t, '#fff5c8');
    ctx.save(); ctx.globalAlpha = 0.45; Art.ell(ctx, 1040, 125, 110, 110); ctx.fillStyle = Art.rg(ctx, 1040, 125, 110, '#fff8b0', 'rgba(255,255,255,0)', 0, 0); ctx.fill(); ctx.restore();
    Art.planet(ctx, 1040, 125, 52, '#fff8b0', '#ffb060');
    World.rainbowArc(ctx, 320, World.GROUND + 100, 390, good ? 0.75 : 0.32 + Storm.count() * 0.055);
    World.ridge(ctx, 460, 0.009, 36, pd.mount2, 1, false);
    World.ridge(ctx, 505, 0.014, 24, pd.mount, 1, false);
    World.ground(ctx, World.GROUND, t, pd.ground, pd.id);
    if (!opt.noDecor) {
      for (let i = 0; i < 11; i++) {
        const x = 45 + i * 120, y = 585 + (i % 3) * 48, c = ['#ff7eb6', '#ffd23f', '#7ee8ff', '#ffffff'][i % 4];
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 35); ctx.lineWidth = 4; ctx.strokeStyle = '#28784e'; ctx.stroke();
        for (let p = 0; p < 5; p++) { const a = p * Math.PI * 2 / 5; Art.ell(ctx, x + Math.cos(a) * 10, y - 38 + Math.sin(a) * 10, 8, 8, c); }
        Art.ell(ctx, x, y - 38, 6, 6, '#ffd23f');
      }
    }
    const rnd = Art.seeded(1407);
    for (let i = 0; i < 24; i++) { const x = v.x0 + rnd() * (v.x1 - v.x0), y = 90 + rnd() * 430; Art.sparkle(ctx, x + Math.sin(t + i) * 9, y, 4 + rnd() * 6, i % 2 ? '#ffffff' : '#ffe3a0', 0.7); }
  };
})();

// После Зазеркалья в отражённом небе появляется закрытая грозой планета.
G.scenes.stormAwaken = {
  enter() {
    if (!Storm.available()) { G.go('map'); return; }
    this.i = 0;
    this.lines = [
      'Когда обе стороны Зазеркалья засияли, в небе показался ещё один луч. Он дрожит и совсем бледный!',
      'Это Цветляндия — планета цветов и малины. Но над ней нависла огромная туча. Она называет себя Грозовиком.',
      'Грозовик унёс маленьких дракончиков в облачный дворец. На планете остался только Ягодка. Он прячется в малиновом кусте!',
    ];
    UI.homeButton(this);
    UI.add(this, { x: 1190, y: 640, r: 50, icon: 'next', color: '#38d6c3', pulse: true, onTap: () => this.next() });
    Voice.say(this.lines[0]);
  },
  next() {
    if (G.fadeDir) return;
    if (++this.i < this.lines.length) { Voice.say(this.lines[this.i]); return; }
    Storm.open(); Voice.stop(); G.go('map', { reveal: STORM_PLANET.id });
  },
  draw(ctx) {
    const t = G.t;
    const v = G.view, g = ctx.createLinearGradient(0, v.y0, 0, v.y1); g.addColorStop(0, '#080524'); g.addColorStop(1, '#37245f');
    ctx.fillStyle = g; ctx.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0); Art.stars(ctx, 771, 170, t);
    Art.planet(ctx, 640, 390, 115, '#ff9ad5', '#6ed58a', 'rgba(255,255,255,0.5)');
    Storm.cloud(ctx, 700, 235, 1.15, t, { kind: false, look: -1 });
    Storm.bush(ctx, 930, 600, 0.75, t, true);
    Art.dragon(ctx, 330, 635, 0.65, { kind: 'kosmik', t, look: 1, happy: false });
    Art.rr(ctx, 130, 32, 1020, 140, 30); ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#ff9ad5'; ctx.stroke();
    UI.wrap(ctx, this.lines[this.i], 640, 102, 930, 27, '#38255e', 31);
  },
};

// Первый перелёт: ребёнок сам находит Ягодку в кусте.
G.scenes.stormIntro = {
  enter() {
    this.i = 0; this.phase = 'story'; this.found = Storm.data().met;
    this.lines = [
      'Цветы опустили головы, а гнёзда пусты. Здесь жили Лютик, Василёк, Мята, Пион и маленький Ягодка.',
      'Огромная туча Грозовик уже унесла четырёх дракончиков. Ягодку он не заметил: тот спрятался в малиновом кусту.',
      'Тихо… Кажется, ветки шевельнулись! Может быть, последний дракончик всё ещё здесь?',
    ];
    UI.homeButton(this);
    this.nextBtn = UI.add(this, { x: 1190, y: 640, r: 50, icon: 'next', color: '#38d6c3', pulse: true, onTap: () => this.next() });
    Voice.say(this.lines[0]);
  },
  next() {
    if (G.fadeDir) return;
    if (this.phase === 'bush') { if (this.found) { Voice.stop(); G.go('home'); } return; }
    if (++this.i < this.lines.length) { Voice.say(this.lines[this.i]); return; }
    this.phase = 'bush'; this.nextBtn.hidden = !this.found;
    Voice.say(this.found ? 'Ягодка снова рад тебя видеть!' : 'Нажми на малиновый куст и позови Ягодку!');
  },
  down(x, y) {
    if (this.phase !== 'bush' || this.found || Math.hypot(x - 850, y - 470) > 190) return;
    this.found = true; Storm.meet(); this.nextBtn.hidden = false;
    Sound.magic(); Sound.purr(1.5, { dragon: 'yagodka' });
    G.burst(850, 410, { kind: 'heart', n: 14, colors: ['#ff7eb6', '#ffd23f'], up: true, g: -40 });
    Voice.say('Привет! Я Ягодка. Я спрятался и не выходил, пока туча не улетела. Ты поможешь мне не попасть в её дворец?');
  },
  draw(ctx) {
    const t = G.t;
    World.bg(ctx, t, { planet: STORM_PLANET.id, noDecor: true });
    Art.astronaut(ctx, 280, 625, 1.05, { t, anim: 'wave', at: t });
    Storm.bush(ctx, 850, 590, 1.65, t, this.phase === 'bush' && !this.found);
    if (this.found) Art.dragon(ctx, 850, 615, 0.72, { kind: 'yagodka', t, happy: true, wave: true });
    if (this.phase === 'story') {
      Art.rr(ctx, 130, 32, 1020, 140, 30); ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#ff9ad5'; ctx.stroke();
      UI.wrap(ctx, this.lines[this.i], 640, 102, 930, 27, '#38255e', 31);
    } else {
      MG.hint(ctx, this.found ? 'Ягодка найден! Теперь нужно защитить его от Грозовика.' : 'Нажми на малиновый куст', 100);
    }
  },
  drawTop(ctx) { UI.drawCounterTopRight(ctx); },
};

// Реплики после каждой успешной защиты и перед финалом.
G.scenes.stormStory = {
  enter(args) {
    this.ch = M.clamp(args.chapter || 1, 1, 4); this.i = 0;
    UI.add(this, { x: 1190, y: 640, r: 50, icon: 'next', color: '#38d6c3', pulse: true, onTap: () => this.next() });
    this.say();
  },
  say() {
    const s = STORM_CHAPTERS[this.ch][this.i]; Voice.say(s.text);
    if (s.who === 'yagodka') Sound.purr(1.4, { dragon: 'yagodka' });
  },
  next() {
    if (G.fadeDir) return;
    if (this.i + 1 < STORM_CHAPTERS[this.ch].length) { this.i++; this.say(); return; }
    Voice.stop();
    if (this.ch === 4) { G.go('stormFinale'); return; }
    Storm.data().chapter = Math.max(Storm.data().chapter, this.ch + 1); S.save(); G.go('home');
  },
  draw(ctx) {
    const t = G.t;
    World.bg(ctx, t, { planet: STORM_PLANET.id, noDecor: true });
    const s = STORM_CHAPTERS[this.ch][this.i];
    Art.astronaut(ctx, 260, 630, 1.05, { t, anim: 'wave', at: t });
    Art.dragon(ctx, 770, 620, 0.72, { kind: 'yagodka', t, happy: s.who === 'yagodka', look: -1, mouth: s.who === 'yagodka' && Math.sin(t * 12) > 0 ? 0.5 : 0 });
    Storm.bush(ctx, 1100, 625, 0.85, t, false);
    Storm.cloud(ctx, 900, 235, this.ch === 4 ? 0.9 : 0.75, t, { kind: false, sorry: this.ch >= 3, talk: s.who === 'storm', look: -1 });
    const dark = s.who !== 'narrator';
    Art.rr(ctx, 130, 32, 1020, 142, 32); ctx.fillStyle = dark ? 'rgba(44,31,84,0.96)' : 'rgba(255,255,255,0.95)'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = this.ch >= 3 ? '#7ee8ff' : '#ff9ad5'; ctx.stroke();
    if (dark) UI.text(ctx, s.who === 'storm' ? 'Грозовик' : 'Ягодка', 175, 61, 23, '#fff3a0', 'left', false);
    UI.wrap(ctx, s.text, 640, 105, 930, 27, dark ? '#ffffff' : '#34245f', 31);
  },
};

// Три возвращения Грозовика. Неуспех ничего не стирает: Ягодка остаётся в кусте.
G.scenes.stormBattle = {
  enter(args) {
    this.round = M.clamp((args && args.round) || Storm.data().battles + 1, 1, 3);
    this.won = false; this.over = false; this.score = 0; this.miss = 0; this.T = 0; this.spawn = 0.5;
    this.shield = 640; this.items = [];
    if (this.round === 3) Storm.dewInit(this, 6);
    UI.homeButton(this);
    this.retry = UI.add(this, { x: 640, y: 225, r: 64, icon: 'replay', color: '#41d982', pulse: true, hidden: true, onTap: () => G.go('stormBattle', { round: this.round }) });
    this.nextBtn = UI.add(this, { x: 1080, y: 625, w: 310, h: 72, label: 'Продолжить', icon: 'next', iconX: -112, fontSize: 27, color: '#38d6c3', pulse: true, hidden: true, onTap: () => G.go('stormStory', { chapter: this.round }) });
    const instructions = [
      'Грозовик вернулся за Ягодкой! Двигай радужный щит и не дай тёмным каплям долететь до куста. Поймай десять!',
      'Туча пускает тёмные клубы ветра! Нажимай на них, пока они не добрались до Ягодки. Рассей двенадцать клубов!',
      'Напои цветы волшебной росой! Перетаскивай капли к цветам того же цвета. Шесть капель создадут радужную защиту!',
    ];
    Voice.say(instructions[this.round - 1]);
  },
  dewComplete() { this.win(); },
  down(x, y) {
    if (this.won || this.over) return;
    if (this.round === 1) { this.shield = M.clamp(x, 150, 1130); return; }
    if (this.round === 2) {
      for (let i = this.items.length - 1; i >= 0; i--) {
        const p = this.items[i];
        if (Math.hypot(x - p.x, y - p.y) < 62) {
          this.items.splice(i, 1); this.score++; Sound.pop(1 + this.score * 0.025); G.burst(p.x, p.y, { kind: 'star', n: 10, colors: ['#7ee8ff', '#ff9ad5', '#ffd23f'], speed: 170 });
          if (this.score >= 12) this.win(); return;
        }
      }
      return;
    }
    Storm.dewDown(this, x, y);
  },
  move(x, y) {
    if (this.won || this.over) return;
    if (this.round === 1) this.shield = M.clamp(x, 150, 1130);
    else if (this.round === 3) Storm.dewMove(this, x, y);
  },
  up(x, y) { if (this.round === 3) Storm.dewUp(this, x, y); },
  update(dt) {
    this.T += dt;
    if (this.won || this.over) return;
    if (this.round === 3) return; // Капли ждут ребёнка: таймера и внезапного поражения нет.
    this.spawn -= dt;
    if (this.spawn <= 0) {
      this.spawn = this.round === 1 ? Math.max(0.52, 0.82 - this.T * 0.003) : 0.75;
      const x = M.rnd(390, 890);
      if (this.round === 1) this.items.push({ x, y: 250, vy: M.rnd(115, 150), sway: M.rnd(0, 6) });
      else {
        const dx = 640 - x, dy = 500 - 240, len = Math.hypot(dx, dy);
        this.items.push({ x, y: 250, vx: dx / len * 75, vy: dy / len * 75 });
      }
    }
    for (let i = this.items.length - 1; i >= 0; i--) {
      const p = this.items[i];
      if (this.round === 1) {
        p.y += p.vy * dt; p.x += Math.sin(this.T * 3 + p.sway) * 18 * dt;
        if (p.y >= 455 && p.y < 530 && Math.abs(p.x - this.shield) < 100) {
          this.items.splice(i, 1); this.score++; Sound.chime(0.85 + this.score * 0.05); G.burst(p.x, 470, { kind: 'star', n: 8, speed: 140 });
          if (this.score >= 10) { this.win(); return; }
          continue;
        }
        if (p.y > 570) { this.items.splice(i, 1); this.miss++; Sound.bump(); }
      } else {
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (Math.hypot(p.x - 640, p.y - 520) < 85) { this.items.splice(i, 1); this.miss++; Sound.bump(); }
      }
      if (this.miss >= 3) { this.fail(); return; }
    }
  },
  win() {
    if (this.won || this.over) return;
    this.won = true; this.items = []; Storm.protect(this.round); Sound.magic(); Sound.win(); UI.reward(8, 640, 400);
    Voice.say(['Ура! Радужный щит не пропустил тучу к Ягодке!', 'Все клубы ветра рассеялись! Ягодка снова в безопасности!', 'Волшебная роса разбудила радужную защиту! Грозовик больше не хочет ссориться!'][this.round - 1]);
    setTimeout(() => { if (G.scene === this) this.nextBtn.hidden = false; }, 1400);
  },
  fail() {
    if (this.won || this.over) return;
    this.over = true; this.items = [];
    Voice.say('Туча подобралась близко, но Ягодка вовремя спрятался! Он не похищен. Попробуем защитить его ещё раз!');
    setTimeout(() => { if (G.scene === this) this.retry.hidden = false; }, 900);
  },

  draw(ctx) {
    const t = G.t;
    World.bg(ctx, t, { planet: STORM_PLANET.id, noDecor: true });
    ctx.save(); ctx.globalAlpha = this.won ? 0.08 : 0.22; ctx.fillStyle = '#17122f'; ctx.fillRect(G.view.x0, G.view.y0, G.view.x1 - G.view.x0, G.view.y1 - G.view.y0); ctx.restore();
    const dew = this.round === 3;
    Storm.cloud(ctx, dew ? 1070 : 640, dew ? 175 : 190, this.round === 1 ? 0.9 : dew ? 0.55 : 0.78, t, { kind: this.won, talk: !this.won && !this.over, sorry: dew });
    Storm.bush(ctx, dew ? 1120 : 640, 620, dew ? 0.65 : 1.05, t, !this.won);
    Art.dragon(ctx, dew ? 1080 : 640, 625, dew ? 0.28 : 0.43, { kind: 'yagodka', t, happy: this.won, look: 0 });
    if (this.round === 1) {
      for (const p of this.items) { Art.ell(ctx, p.x, p.y, 24, 29, '#42365f'); Art.ell(ctx, p.x - 7, p.y - 8, 6, 8, '#8f7eb8'); }
      ctx.save(); ctx.translate(this.shield, 475);
      ctx.beginPath(); ctx.arc(0, 25, 105, Math.PI, 0); ctx.lineWidth = 20; ctx.strokeStyle = '#ff7eb6'; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 25, 86, Math.PI, 0); ctx.lineWidth = 14; ctx.strokeStyle = '#ffd23f'; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 25, 70, Math.PI, 0); ctx.lineWidth = 12; ctx.strokeStyle = '#7ee8ff'; ctx.stroke(); ctx.restore();
    } else if (this.round === 2) {
      for (const p of this.items) {
        ctx.save(); ctx.globalAlpha = 0.35; Art.ell(ctx, p.x, p.y, 56, 48, '#b9a8ff'); ctx.restore();
        for (let k = 0; k < 4; k++) Art.ell(ctx, p.x - 28 + k * 18, p.y + (k % 2) * 8, 25, 22, '#55436f');
        Art.ell(ctx, p.x - 10, p.y - 4, 4, 6, '#ffffff'); Art.ell(ctx, p.x + 12, p.y - 4, 4, 6, '#ffffff');
      }
    } else {
      Storm.dewRender(ctx, this, t);
    }
    const goal = this.round === 1 ? 10 : this.round === 2 ? 12 : 6;
    MG.bar(ctx, this.score / goal, 'Защита ' + this.round + ' / 3   •   ' + this.score + ' / ' + goal, '#ff7eb6');
    if (this.round !== 3) {
      Art.rr(ctx, 1000, 105, 230, 52, 24); ctx.fillStyle = 'rgba(30,14,70,0.72)'; ctx.fill();
      UI.text(ctx, 'Промахи: ' + this.miss + ' / 3', 1115, 133, 22, this.miss ? '#ffd0dc' : '#ffffff', 'center', true);
    }
    MG.hint(ctx, this.won ? 'Ягодка защищён!' : this.over ? 'Ягодка спрятался. Можно повторить!' : this.round === 1 ? 'Двигай радужный щит пальцем' : this.round === 2 ? 'Нажимай на тёмные клубы' : 'Перетащи каплю к цветку того же цвета', 108);
    if ((this.won || this.over) && (!this.nextBtn.hidden || !this.retry.hidden)) UI.text(ctx, this.won ? 'Грозовик отступил!' : 'Ещё раз?', 640, 305, 38, '#ffffff', 'center', true);
  },
  drawTop(ctx) { UI.drawCounterTopRight(ctx); },
};

// Финал: четыре дракончика по имени выходят из облачного дворца, туча становится добрым облаком.
G.scenes.stormFinale = {
  enter() {
    this.released = Storm.data().finale ? STORM_STOLEN.slice() : [];
    this.done = Storm.data().finale; this.k = this.done ? 1 : 0;
    this.fly = STORM_STOLEN.map((id, i) => ({ id, k: this.done ? 1 : 0, i }));
    UI.homeButton(this);
    this.nextBtn = UI.add(this, { x: 1110, y: 650, r: 50, icon: 'next', color: '#38d6c3', pulse: true, hidden: !this.done, onTap: () => G.go('home') });
    Voice.say(this.done ? 'Все дракончики дома, а Грозовик стал добрым облаком!' : 'Грозовик раскаялся! Нажми на четыре облачные дверцы и выпусти всех похищенных дракончиков.');
  },
  down(x, y) {
    if (this.done) return;
    for (let i = 0; i < 4; i++) {
      const px = 310 + i * 220;
      if (!this.released.includes(STORM_STOLEN[i]) && Math.hypot(x - px, y - 380) < 95) {
        const id = STORM_STOLEN[i]; this.released.push(id); Sound.magic(); Sound.purr(1.4, { dragon: id });
        G.tween(this.fly[i], { k: 1 }, 1.4, G.ease.outQuad);
        G.burst(px, 390, { kind: 'heart', n: 12, colors: ['#ff7eb6', '#ffd23f', '#7ee8ff'], speed: 210 });
        Voice.say(DRAGON_BY_ID[id].name + ' свободен и возвращается домой!');
        if (this.released.length === 4) this.solve();
        return;
      }
    }
  },
  solve() {
    this.done = true; Storm.finish(); Sound.win(); Sound.magic();
    G.tween(this, { k: 1 }, 2.2, G.ease.inOutQuad, () => { this.nextBtn.hidden = false; });
    for (let i = 0; i < 9; i++) setTimeout(() => G.burst(M.rnd(180, 1100), M.rnd(100, 560), { kind: i % 2 ? 'heart' : 'confetti', n: 22, speed: 300 }), i * 170);
    Voice.say('Все вернулись: Лютик, Василёк, Мята и Пион снова дома! Грозовик превратился в доброе облако. Теперь он будет поливать цветы и приходить играть!');
  },
  draw(ctx) {
    const t = G.t;
    World.bg(ctx, t, { planet: STORM_PLANET.id, noDecor: true });
    if (this.done) World.rainbowArc(ctx, 640, 640, 600, 0.45 * this.k);
    Storm.cloud(ctx, 640, 180, 1.05, t, { kind: this.done, sorry: !this.done, talk: !this.done });
    Art.dragon(ctx, 1080, 620, 0.5, { kind: 'yagodka', t, happy: this.done, wave: this.done });
    Storm.bush(ctx, 1180, 640, 0.6, t, false);
    for (let i = 0; i < 4; i++) {
      const id = STORM_STOLEN[i], px = 310 + i * 220, f = this.fly[i], free = this.released.includes(id);
      const x = M.lerp(px, 460 + i * 175, f.k), y = M.lerp(460, 610, f.k) - Math.sin(f.k * Math.PI) * 100;
      if (!free) {
        ctx.save(); ctx.globalAlpha = 0.9; Art.ell(ctx, px, 385, 92, 80, 'rgba(216,230,255,0.35)'); ctx.lineWidth = 5; ctx.strokeStyle = '#d8e8ff'; ctx.stroke(); ctx.restore();
        Art.dragon(ctx, px, 435, 0.37, { kind: id, t: t + i, look: 0, mouth: 0.5 });
        Art.rr(ctx, px - 70, 315, 140, 34, 16); ctx.fillStyle = '#55436f'; ctx.fill();
        UI.text(ctx, DRAGON_BY_ID[id].name, px, 333, 21, '#ffffff', 'center', false);
      } else Art.dragon(ctx, x, y, 0.43, { kind: id, t: t + i, happy: true, flying: f.k < 1, lift: 0 });
    }
    UI.text(ctx, this.done ? 'Все дома! Грозовик — наш друг' : 'Освободи всех четырёх дракончиков', 640, 695, 31, '#ffffff', 'center', true);
    MG.bar(ctx, this.released.length / 4, 'Вернулось: ' + this.released.length + ' / 4', '#41d982');
  },
  drawTop(ctx) { UI.drawCounterTopRight(ctx); },
};
