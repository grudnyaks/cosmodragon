// Кострания: водяной дракон Плеск, безопасные костры и живительный тёплый пар.
'use strict';

const KOST_COLORS = ['#ffd23f', '#ff9a3c', '#7ee8ff', '#41d982', '#ff7eb6', '#b07cff'];
const KOST_FIRE_POINTS = [[360, 355], [555, 260], [750, 270], [930, 385]];
function kostFlame(ctx, x, y, s, t, lit, water) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  Depth.shadow(ctx, 0, 14, 74, 16, 0.2);
  for (let i = 0; i < 9; i++) { const a = i * Math.PI * 2 / 9; Art.ell(ctx, Math.cos(a) * 58, Math.sin(a) * 19, 22, 14, i % 2 ? '#807489' : '#9b8b93', a); }
  ctx.save(); ctx.translate(0, -5); ctx.rotate(0.35); Art.rr(ctx, -47, -10, 94, 19, 9); ctx.fillStyle = '#704132'; ctx.fill(); ctx.restore();
  ctx.save(); ctx.translate(0, -5); ctx.rotate(-0.35); Art.rr(ctx, -47, -10, 94, 19, 9); ctx.fillStyle = '#87503a'; ctx.fill(); ctx.restore();
  if (lit) {
    const pulse = 1 + Math.sin(t * 5 + x) * 0.06;
    ctx.save(); ctx.globalAlpha = 0.22; Art.ell(ctx, 0, -48, 75 * pulse, 90 * pulse, '#ffd23f'); ctx.restore();
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.moveTo(i * 25 - 20, -10); ctx.quadraticCurveTo(i * 30 - 35, -65, i * 18 + Math.sin(t * 4 + i) * 9, -105 - (1 - Math.abs(i)) * 30); ctx.quadraticCurveTo(i * 25 + 35, -65, i * 25 + 20, -10); ctx.closePath();
      ctx.fillStyle = i === 0 ? '#ffd23f' : '#ff853c'; ctx.fill();
      if (i === 0) { ctx.beginPath(); ctx.moveTo(-11, -12); ctx.quadraticCurveTo(-15, -60, 4, -91); ctx.quadraticCurveTo(22, -42, 12, -12); ctx.fillStyle = '#fff3a0'; ctx.fill(); }
    }
  } else {
    Art.ell(ctx, 0, -13, 37, 13, water ? '#457b98' : '#393342');
    for (let i = 0; i < 3; i++) { ctx.save(); ctx.globalAlpha = 0.22; Art.ell(ctx, -15 + i * 16 + Math.sin(t + i) * 6, -45 - (t * 17 + i * 24) % 45, 14 + i * 3, 20 + i * 3, '#c3c1d2'); ctx.restore(); }
  }
  ctx.restore();
}
function kostFlower(ctx, x, y, s, t, bloom) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.lineCap = 'round'; ctx.lineWidth = 15; ctx.strokeStyle = bloom ? '#41b982' : '#526775'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-12, -85, 0, -160); ctx.stroke();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.sin(t) * 0.025; ctx.save(); ctx.translate(0, -165); ctx.rotate(a); Art.ell(ctx, 0, bloom ? -47 : -25, bloom ? 28 : 17, bloom ? 55 : 28, bloom ? ['#ff9a3c', '#ffd23f', '#7ee8ff', '#ff7eb6'][i % 4] : '#677383'); ctx.restore(); }
  Art.ell(ctx, 0, -165, bloom ? 37 : 25, bloom ? 37 : 25, bloom ? '#fff3a0' : '#4b5264'); ctx.lineWidth = 5; ctx.strokeStyle = '#644d72'; ctx.stroke();
  if (bloom) { Art.sparkle(ctx, 0, -165, 30 + Math.sin(t * 3) * 5, '#ffffff'); for (let i = 0; i < 5; i++) { ctx.save(); ctx.globalAlpha = 0.22; Art.ell(ctx, -65 + i * 32 + Math.sin(t + i) * 8, -225 - (t * 15 + i * 17) % 50, 21, 29, '#d8fbff'); ctx.restore(); } }
  ctx.restore();
}
function kostJet(ctx, x1, y1, x2, y2, t, strength) {
  const k = strength == null ? 1 : strength; if (k <= 0) return;
  ctx.save(); ctx.globalAlpha = Math.min(1, k); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo((x1 + x2) / 2, Math.min(y1, y2) - 45, x2, y2); ctx.lineWidth = 18; ctx.strokeStyle = 'rgba(126,232,255,0.35)'; ctx.stroke();
  ctx.lineWidth = 8; ctx.strokeStyle = '#a8f4ff'; ctx.stroke();
  for (let i = 0; i < 7; i++) { const q = (t * 1.8 + i / 7) % 1, x = M.lerp(x1, x2, q), y = M.lerp(y1, y2, q) - Math.sin(q * Math.PI) * 45; Art.ell(ctx, x, y, 7, 10, '#d8fbff'); }
  ctx.restore();
}

const Kostraniya = {
  data() { return S.data.kostraniya; },
  available() { return Mermaid.data().finale; },
  normalize() { const d = this.data(); d.chapter = M.clamp(Math.floor(Number(d.chapter) || 0), 0, 4); d.gardens = M.clamp(Math.floor(Number(d.gardens) || 0), 0, 7); },
  mapPlanets() { const list = Mermaid.mapPlanets(); return this.data().open ? list.concat([KOSTRANIYA_PLANET]) : list; },
  count() { return KOSTRANIYA_PLANET.games.filter(g => (PS(KOSTRANIYA_PLANET.id).games[g.scene] || 0) > 0).length; },
  finalDue() { const d = this.data(); return d.open && d.met && !d.finale && this.count() >= 7; },
  afterWin(key) {
    if (!KOSTRANIYA_PLANET.games.some(g => g.scene === key)) return;
    const d = this.data(); d.gardens = this.count();
    if (d.finale) { Ach.check(); S.save(); return; }
    const n = this.count(), chapter = n >= 5 ? 3 : n >= 3 ? 2 : n >= 1 ? 1 : 0, from = G.scene;
    if (chapter > d.chapter) { d.chapter = chapter; d.pending = true; }
    d.stage = this.finalDue() ? 'finale' : 'play'; Ach.check(); S.save();
    G.wait(2.8, () => { if (G.scene !== from || d.finale) return; if (this.finalDue()) G.go('kostraniyaFinale'); else if (d.pending) G.go('kostraniyaStory', { chapter: d.chapter }); });
  },
  open() {
    const d = this.data(); if (d.open) return; d.open = true; d.stage = 'awakened';
    if (!S.data.unlocked.includes(KOSTRANIYA_PLANET.id)) S.data.unlocked.push(KOSTRANIYA_PLANET.id);
    stat('kostraniyaOpen'); Ach.check(); S.save();
  },
  meet() { const d = this.data(); d.met = true; d.stage = d.finale ? 'done' : 'play'; if (d.finale) { d.friend = true; d.pending = false; d.chapter = 4; } PS(KOSTRANIYA_PLANET.id).visited = true; S.save(); },
  finish() {
    const d = this.data(); if (d.finale) return; d.finale = true; d.friend = true; d.pending = false; d.stage = 'done'; d.chapter = 4; d.gardens = 7;
    stat('kostraniyaDone'); Ach.check(); S.save();
  },
  homeLine() {
    const d = this.data(), n = this.count();
    if (d.finale) return 'Плеск: Теперь я умею беречь добрый огонь! Вода наполняет ручьи, костры греют путников, а паровой цветок расцвёл.';
    if (this.finalDue()) return 'Все семь костровых полян готовы! Коснись большого парового цветка — пора разжечь сердце Кострании!';
    if (d.pending) return 'Плеск вспомнил новую часть истории. Коснись парового цветка и послушай!';
    return 'Восстановлено костровых полян: ' + n + ' из 7. Выбирай любые игры: заработанные искры и открытые главы не исчезают.';
  },
  planet(ctx, x, y, r, t) {
    Depth.planet(ctx, x, y, r, '#ffb067', '#59344f', 'rgba(126,232,255,0.65)', t);
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r - 2, 0, Math.PI * 2); ctx.clip();
    ctx.beginPath(); ctx.moveTo(x - r, y + r * 0.25); ctx.quadraticCurveTo(x, y - r * 0.1, x + r, y + r * 0.3); ctx.lineWidth = r * 0.18; ctx.strokeStyle = '#65c9db'; ctx.stroke(); ctx.restore();
    kostFlame(ctx, x - r * 0.2, y + r * 0.18, r / 150, t, this.data().finale, !this.data().finale);
  },
  camp(ctx, x, y, s, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); kostFlower(ctx, 0, 0, 0.85, t, this.data().finale); ctx.restore();
  },
};
Kostraniya.normalize();

G.scenes.kostraniyaAwaken = {
  enter() {
    this.phase = 0; this.signals = []; this.pts = [[430, 270], [640, 190], [825, 310]]; UI.homeButton(this);
    Voice.say('Над Перлией поднялись три дымных сигнала. Коснись каждого и узнай, кто просит помощи!');
  },
  down(x, y) {
    if (this.phase === 0) {
      for (let i = 0; i < 3; i++) if (!this.signals.includes(i) && Math.hypot(x - this.pts[i][0], y - this.pts[i][1]) < 76) {
        this.signals.push(i); Sound.pop(0.8 + i * 0.15); G.burst(this.pts[i][0], this.pts[i][1], { kind: 'dot', n: 12, colors: ['#7ee8ff', '#ffd23f'] });
        if (this.signals.length === 3) { this.phase = 1; Voice.say('Сигнал с Кострании: «Плеск загасил все костры! Без них замёрзли тёплые сады». Коснись новую планету и открой маршрут!'); Sound.magic(); }
        return;
      }
    } else if (this.phase === 1 && Math.hypot(x - 1050, y - 385) < 120) {
      this.phase = 2; Kostraniya.open(); Sound.magic(); Voice.say('Кострания открыта! Там живёт водяной дракон Плеск. Полетели узнавать, зачем он погасил костры!');
      G.wait(1.6, () => { if (G.scene === this) G.go('map', { reveal: KOSTRANIYA_PLANET.id }); });
    }
  },
  draw(ctx) {
    const t = G.t, v = G.view, bg = ctx.createLinearGradient(0, v.y0, 0, v.y1); bg.addColorStop(0, '#100d30'); bg.addColorStop(1, '#633951');
    ctx.fillStyle = bg; ctx.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0); Depth.layer(ctx, 0.22, () => Art.stars(ctx, 3401, 100, t));
    UI.text(ctx, this.phase === 0 ? 'Дымные сигналы: ' + this.signals.length + ' / 3' : this.phase === 1 ? 'Коснись Кострании' : 'Маршрут открыт!', 640, 55, 36, '#fff3c0', 'center', true);
    Art.astronaut(ctx, 205, 595, 0.9, { t, anim: 'wave', at: t }); Mermaid.planet(ctx, 185, 245, 70, t);
    this.pts.forEach((p, i) => {
      if (this.signals.includes(i)) { Art.roundStar(ctx, p[0], p[1], 23, '#7ee8ff', '#23385f'); return; }
      for (let k = 0; k < 5; k++) { ctx.save(); ctx.globalAlpha = 0.35; Art.ell(ctx, p[0] + Math.cos(k) * 24, p[1] + Math.sin(k * 1.8) * 20, 37, 32, '#b9b5c8'); ctx.restore(); }
      Art.sparkle(ctx, p[0], p[1], 25 + Math.sin(t * 3 + i) * 5, '#ffd23f');
    });
    Kostraniya.planet(ctx, 1050, 385, this.phase >= 1 ? 105 + Math.sin(t * 3) * 4 : 72, t);
    if (this.phase === 1) Art.sparkle(ctx, 1050, 385, 60, '#ffffff');
    Depth.atmosphere(ctx, t);
  },
};

G.scenes.kostraniyaIntro = {
  enter() {
    this.i = 0; this.lines = [
      'Привет! Я Плеск, водяной дракон Кострании. Я плююсь водой — иногда получается очень большая струя!',
      'Ветер разбросал опасные искры. Я погасил их, но заодно потушил и добрые сигнальные костры. Теперь тёплые сады замерзают.',
      'Поможешь вернуть огонь в безопасные каменные круги? А я наполню ручьи и буду следить, чтобы искры не разлетались.',
      'Семь игр восстановят костровые поляны. Ошибаться можно: ничего заработанного не исчезнет, а воду и огонь мы научимся использовать вместе!'
    ]; UI.homeButton(this); UI.add(this, { x: 1200, y: 620, r: 50, icon: 'next', color: '#7ee8ff', pulse: true, onTap: () => this.next() }); Voice.say(this.lines[0]);
  },
  next() { if (this.i < this.lines.length - 1) { this.i++; Voice.say(this.lines[this.i]); } else { Kostraniya.meet(); G.go('home'); } },
  down(x, y) { if (y > 520 && x > 150 && x < 1130) this.next(); },
  draw(ctx) {
    const t = G.t; World.bg(ctx, t, { noDecor: true, noBeacon: true });
    Art.dragon(ctx, 355, 600, 0.9, { kind: 'plesk', t, happy: this.i >= 2 }); Art.astronaut(ctx, 885, 605, 0.95, { t, anim: 'wave', at: t });
    if (this.i === 0) { kostFlame(ctx, 620, 565, 0.8, t, false, true); kostJet(ctx, 440, 430, 610, 490, t, 0.8); }
    Art.rr(ctx, 145, 495, 990, 175, 34); ctx.fillStyle = 'rgba(255,250,235,0.96)'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#7ee8ff'; ctx.stroke();
    UI.wrap(ctx, this.lines[this.i], 640, 535, 900, 24, '#4b3453', 32);
  },
};

const KOST_STORIES = {
  1: ['Первая поляна снова тёплая! Плеск заметил: вода не исчезла после тушения — она побежала по старым руслам к замёрзшим садам.', 'Значит, не нужно выбирать между водой и огнём. Нужно вернуть каждому его безопасное место.'],
  2: ['Три поляны восстановлены! Из тёплой земли поднялся первый пар. В нём видны воспоминания: раньше Плеск специально гасил только опасные искры, а жители сами зажигали добрые костры.', 'Сильный ветер всё перепутал. Плеск испугался и стал тушить каждый огонёк — теперь мы исправим это вместе.'],
  3: ['Пять полян сияют! Ручьи дошли до большого парового цветка в центре планеты. Он может согреть всю Костранию, но для этого нужны и вода, и ровное тепло.', 'Плеск больше не стыдится своей струи. Он наполнит каменную чашу, а ты вернёшь огонь в четыре безопасных круга!']
};
G.scenes.kostraniyaStory = {
  enter(args) {
    this.ch = M.clamp((args && args.chapter) || Kostraniya.data().chapter, 1, 3); this.i = 0; Kostraniya.data().pending = false; S.save(); UI.homeButton(this);
    UI.add(this, { x: 1200, y: 620, r: 50, icon: 'next', color: '#ff9a3c', pulse: true, onTap: () => this.next() }); Voice.say(KOST_STORIES[this.ch][0]);
  },
  next() { if (this.i === 0) { this.i = 1; Voice.say(KOST_STORIES[this.ch][1]); } else G.go('home'); },
  down(x, y) { if (y > 525 && x > 150 && x < 1130) this.next(); },
  draw(ctx) {
    const t = G.t; World.bg(ctx, t, { noDecor: true, noBeacon: true }); Art.dragon(ctx, 275, 600, 0.82, { kind: 'plesk', t, happy: true });
    kostFlame(ctx, 900, 590, 0.85, t, true); if (this.ch >= 2) kostFlower(ctx, 1080, 590, 0.52, t, this.ch >= 3);
    Art.rr(ctx, 145, 510, 990, 160, 32); ctx.fillStyle = 'rgba(255,250,235,0.97)'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#ff9a3c'; ctx.stroke();
    UI.text(ctx, 'Глава ' + this.ch, 640, 100, 35, '#fff3c0', 'center', true); UI.wrap(ctx, KOST_STORIES[this.ch][this.i], 640, 548, 900, 24, '#4b3453', 32);
  },
};

G.scenes.kostraniyaFinale = {
  enter() {
    this.replay = Kostraniya.data().finale; this.phase = this.replay ? 3 : 0; this.fires = this.replay ? 4 : 0; this.water = this.replay ? 3 : 0;
    this.lit = [false, false, false, false]; if (this.replay) this.lit.fill(true); this.jet = 0;
    UI.homeButton(this); this.nextBtn = UI.add(this, { x: 1200, y: 620, r: 50, icon: 'next', color: '#41d982', pulse: true, hidden: !this.replay, onTap: () => G.go('home') });
    Voice.say(this.replay ? 'Паровой цветок расцвёл! Добрые костры горят, ручьи полны, а Плеск бережёт и воду, и огонь.' : 'Коснись четырёх каменных кругов с надписью «Зажги». Мы вернём добрый огонь только в безопасные места!');
  },
  down(x, y) {
    if (this.phase === 0) {
      for (let i = 0; i < KOST_FIRE_POINTS.length; i++) if (!this.lit[i] && Math.hypot(x - KOST_FIRE_POINTS[i][0], y - KOST_FIRE_POINTS[i][1]) < 88) {
        this.lit[i] = true; this.fires++; Sound.fire(); G.burst(x, y - 45, { kind: 'star', n: 12, colors: ['#ffd23f', '#ff9a3c'] });
        if (this.fires === 4) { this.phase = 1; Voice.say('Добрые костры горят! Теперь три раза коснись Плеска: его вода наполнит каменную чашу и погасит последние блуждающие искры.'); }
        return;
      }
    } else if (this.phase === 1 && Math.abs(x - 1040) < 120 && y > 310 && y < 620) {
      this.water++; this.jet = 1; Sound.pop(0.7 + this.water * 0.12); G.burst(850, 480, { kind: 'dot', n: 12, colors: ['#7ee8ff', '#d8fbff'] });
      if (this.water === 3) { this.phase = 2; Sound.magic(); Voice.say('Чаша полна, опасные искры погашены! Коснись большого парового цветка в центре и соедини тепло с водой!'); }
      else Voice.say('Отличная струя! Воды в чаше: ' + this.water + ' из 3. Коснись Плеска ещё раз!');
    } else if (this.phase === 2 && Math.abs(x - 640) < 145 && y > 170 && y < 560) {
      this.phase = 3; Kostraniya.finish(); this.nextBtn.hidden = false; Sound.win(); G.burst(640, 330, { kind: 'confetti', n: 80, colors: KOST_COLORS, speed: 340 });
      Voice.say('Ура! Тёплый пар разбудил все сады! Плеск понял: его вода не враг огню. Вместе они сделали Костранию тёплой и живой!');
    }
  },
  update(dt) { this.jet = Math.max(0, this.jet - dt * 0.55); },
  draw(ctx) {
    const t = G.t; World.bg(ctx, t, { noDecor: true, noBeacon: true });
    const title = this.phase === 0 ? 'Зажги добрые костры: ' + this.fires + ' / 4' : this.phase === 1 ? 'Наполни чашу водой: ' + this.water + ' / 3' : this.phase === 2 ? 'Коснись парового цветка' : 'Кострания снова тёплая!';
    UI.text(ctx, title, 640, 55, 35, '#fff3c0', 'center', true);
    KOST_FIRE_POINTS.forEach((p, i) => { kostFlame(ctx, p[0], p[1] + 65, 0.68, t + i, this.lit[i], false); if (!this.lit[i]) { ctx.save(); ctx.setLineDash([9, 8]); Art.ell(ctx, p[0], p[1] + 10, 78 + Math.sin(t * 4 + i) * 4, 72); ctx.lineWidth = 5; ctx.strokeStyle = '#ffd23f'; ctx.stroke(); ctx.restore(); UI.text(ctx, 'ЗАЖГИ', p[0], p[1] + 20, 20, '#fff3c0', 'center', true); } });
    kostFlower(ctx, 640, 575, this.phase >= 2 ? 1 : 0.8, t, this.phase >= 3);
    Art.dragon(ctx, 1060, 615, 0.72, { kind: 'plesk', t, happy: this.phase >= 2 });
    Art.ell(ctx, 865, 505, 78, 30, '#74677e'); Art.ell(ctx, 865, 493, 62, 20, this.water ? '#54b9d5' : '#393342');
    if (this.phase === 1 && this.jet > 0) kostJet(ctx, 985, 460, 865, 480, t, this.jet);
    if (this.phase === 1) { Art.sparkle(ctx, 1040, 410, 35 + Math.sin(t * 4) * 5, '#7ee8ff'); UI.text(ctx, 'КОСНИСЬ ПЛЕСКА', 1015, 265, 21, '#d8fbff', 'center', true); }
    if (this.phase === 2) Art.sparkle(ctx, 640, 335, 70 + Math.sin(t * 3) * 8, '#ffffff');
    if (this.phase < 3) { Art.rr(ctx, 300, 96, 680, 54, 27); ctx.fillStyle = 'rgba(45,30,65,0.8)'; ctx.fill(); UI.text(ctx, this.phase === 0 ? 'Касайся светящихся каменных кругов' : this.phase === 1 ? 'Каждое касание Плеска даёт струю воды' : 'Большой цветок в центре уже светится', 640, 130, 23, '#ffffff', 'center', false); }
  },
};

// Сумеречный 2.5D-мир: дальние горы, костровые поляны и ручьи оживают по мере истории.
const kostOldBg = World.bg;
World.bg = function (ctx, t, opt) {
  opt = opt || {}; const pd = PLANET_BY_ID[opt.planet || S.data.planet];
  if (!pd || !pd.kostraniya) return kostOldBg.call(World, ctx, t, opt);
  const v = G.view, d = Kostraniya.data(), life = d.finale ? 1 : Kostraniya.count() / 7;
  const sky = ctx.createLinearGradient(0, v.y0, 0, 610); sky.addColorStop(0, '#17133f'); sky.addColorStop(0.6, Art.mix('#49314f', '#a54f5e', life)); sky.addColorStop(1, '#e18a66');
  ctx.fillStyle = sky; ctx.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0);
  Depth.layer(ctx, 0.18, () => Art.stars(ctx, 3401, 85, t, 360));
  Depth.layer(ctx, 0.28, () => { Art.ell(ctx, 1050, 145, 62, 62, '#ffe0bd'); Art.ell(ctx, 1030, 125, 12, 9, '#dcb6b0'); });
  Depth.layer(ctx, 0.38, () => {
    ctx.beginPath(); ctx.moveTo(v.x0 - 30, 520); for (let x = v.x0 - 30; x <= v.x1 + 30; x += 70) ctx.lineTo(x, 350 + Math.sin(x * 0.008) * 80 + Math.sin(x * 0.021) * 25); ctx.lineTo(v.x1 + 30, 590); ctx.lineTo(v.x0 - 30, 590); ctx.closePath(); ctx.fillStyle = '#49354f'; ctx.fill();
  });
  Depth.layer(ctx, 0.58, () => {
    for (let i = 0; i < 6; i++) { const x = 110 + i * 220; kostFlame(ctx, x, 470 + (i % 2) * 28, 0.42, t + i, i / 6 < life, i / 6 >= life); }
  });
  Depth.haze(ctx, t);
  ctx.beginPath(); ctx.moveTo(v.x0 - 30, 570); ctx.quadraticCurveTo(310, 510, 620, 575); ctx.quadraticCurveTo(970, 510, v.x1 + 30, 560); ctx.lineTo(v.x1 + 30, v.y1 + 30); ctx.lineTo(v.x0 - 30, v.y1 + 30); ctx.closePath(); ctx.fillStyle = Art.mix('#3d354a', '#66504f', life * 0.65); ctx.fill();
  ctx.beginPath(); ctx.moveTo(500, 700); ctx.bezierCurveTo(430, 610, 810, 630, 720, 545); ctx.lineWidth = 42; ctx.lineCap = 'round'; ctx.strokeStyle = life > 0.15 ? '#397e9c' : '#383c52'; ctx.stroke();
  ctx.lineWidth = 13; ctx.strokeStyle = life > 0.15 ? '#7ee8ff' : '#4d5268'; ctx.stroke();
  for (let i = 0; i < 8; i++) { const x = 75 + i * 160, grown = i / 8 < life; ctx.beginPath(); ctx.moveTo(x, 625); ctx.quadraticCurveTo(x - 12, 590, x + Math.sin(t + i) * 4, 560 - (grown ? 25 : 0)); ctx.lineWidth = 10; ctx.strokeStyle = grown ? '#41b982' : '#4d5864'; ctx.stroke(); if (grown) Art.roundStar(ctx, x, 540 - (i % 2) * 12, 13, KOST_COLORS[i % KOST_COLORS.length], '#59405d'); }
  if (!opt.noDecor) Depth.layer(ctx, 1.08, () => { for (let i = 0; i < 7; i++) Art.sparkle(ctx, 90 + i * 185, 590 + Math.sin(t * 2 + i) * 18, 7 + i % 3 * 2, life > i / 7 ? '#ffd23f' : '#718096'); });
  Depth.atmosphere(ctx, t); if (!opt.noDecor) Depth.foreground(ctx, t, pd);
};
