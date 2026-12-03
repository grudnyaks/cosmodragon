// «Зазеркалье»: секретный эпилог после вылупления Космика.
// Планета не входит в PLANETS, поэтому двенадцать обычных маяков остаются отдельной механикой.
'use strict';

const MIRROR_CHAPTERS = [
  [
    { who: 'narrator', text: 'Космик пролетел сквозь настоящее созвездие! Перед нами планета, которой не было на карте.' },
    { who: 'zerkalik', text: 'Привет! Я Зеркалик. Ты всё-таки увидел мою звёздочку в шлеме!' },
    { who: 'narrator', text: 'Зеркалик стоит напротив и повторяет каждое движение. Только дерево за ним почти прозрачное.' },
    { who: 'zerkalik', text: 'У нас всё имеет отражение, но света хватает не всем. Поиграешь со мной? Вместе мы найдём потерянные блики!' },
  ],
  [
    { who: 'narrator', text: 'Первая находка вернула цвет холму. А на земле появился след — ещё до того, как Зеркалик шагнул!' },
    { who: 'zerkalik', text: 'Так тут всё устроено. Смотри не только вперёд: отражение тоже показывает дорогу.' },
  ],
  [
    { who: 'narrator', text: 'В прозрачном камне видны двенадцать маяков. Их лучи яркие, но все смотрят в одну сторону.' },
    { who: 'zerkalik', text: 'Мы видим ваш свет издалека. Я отправлял вам отражения, но они не могли согреть нашу планету.' },
    { who: 'kosmik', text: 'Значит, ты не прятал сияние — ты звал нас в гости!' },
  ],
  [
    { who: 'zerkalik', text: 'Я долго думал, что кто-то закрыл наш мир. А потом увидел: Зазеркалье — обратная сторона галактики!' },
    { who: 'narrator', text: 'Никто ничего не отрезал. Двенадцать маяков светили наружу, а внутрь, к Зазеркалью, лучи не поворачивались.' },
    { who: 'kosmik', text: 'Тогда свет должен лететь в обе стороны! Собери последние блики — и мы настроим маяки вместе.' },
  ],
  [
    { who: 'zerkalik', text: 'Все семь игр сияют! Теперь нажимай на маяки: пусть каждый освещает и знакомую сторону, и Зазеркалье.' },
  ],
];

const Mirror = {
  data() { return S.data.mirror; },
  available() { return Egg.hatched(); },
  mapPlanets() { return this.data().open ? PLANETS.concat([SECRET_PLANET]) : PLANETS; },
  count() { return SECRET_PLANET.games.filter(g => (PS('mirror').games[g.scene] || 0) > 0).length; },
  finalDue() { const d = this.data(); return d.open && !d.finale && this.count() >= 7; },
  afterWin() {
    if (this.data().finale) return;
    const n = this.count(), chapter = n >= 7 ? 4 : n >= 5 ? 3 : n >= 3 ? 2 : n >= 1 ? 1 : -1;
    if (chapter < 0 || this.data().chapter > chapter) return;
    const from = G.scene;
    G.wait(2.8, () => { if (G.scene === from && this.data().chapter <= chapter) G.go('mirrorStory', { chapter }); });
  },
  homeLine() {
    const d = this.data(), n = this.count();
    if (d.finale) return 'Зазеркалье сияет! Все игры и зеркальная игра вдвоём остаются с тобой. Зеркалик очень рад гостям!';
    if (d.chapter === 0) return 'Поздоровайся с Зеркаликом! Выбирай любую игру — каждая новая победа возвращает планете блеск.';
    if (n < 7) return 'Сияние собрано в ' + n + ' играх из семи. Можно выбирать любые — повторять пройденное необязательно!';
    return 'Все блики найдены! Поговори с Зеркаликом и помоги развернуть лучи маяков.';
  },
  open() {
    const d = this.data(); d.open = true; d.stage = 'open';
    if (!S.data.unlocked.includes('mirror')) S.data.unlocked.push('mirror');
    S.save(); stat('mirrorOpen');
  },
  finish() {
    const d = this.data(); if (d.finale) return;
    d.finale = true; d.stage = 'done'; d.chapter = 5;
    PS('mirror').beacon = true; S.save(); stat('mirrorDone');
  },
  arch(ctx, x, y, s, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.globalAlpha = this.data().finale ? 1 : 0.72;
    ctx.beginPath(); ctx.ellipse(0, -80, 82, 116, 0, Math.PI, 0); ctx.lineTo(82, 0); ctx.lineTo(-82, 0); ctx.closePath();
    const g = ctx.createLinearGradient(-80, -180, 80, 0); g.addColorStop(0, '#c8fbff'); g.addColorStop(0.5, '#7868c8'); g.addColorStop(1, '#ffc8f0');
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#e8fcff'; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -68, 56, 91, 0, Math.PI, 0); ctx.lineTo(56, 0); ctx.lineTo(-56, 0); ctx.closePath(); ctx.fillStyle = '#17184d'; ctx.fill();
    for (let i = 0; i < 5; i++) Art.sparkle(ctx, Math.sin(t + i * 2) * 42, -35 - i * 27, 8 + (i % 2) * 4, '#ffffff', 0.8);
    ctx.restore();
  },
};

// Небо-отражение: горы повторяются вниз, до финала часть мира остаётся прозрачной.
(function () {
  const oldBg = World.bg;
  World.bg = function (ctx, t, opt) {
    opt = opt || {};
    const pd = PLANET_BY_ID[opt.planet || S.data.planet];
    if (!pd || pd.id !== 'mirror') return oldBg.call(World, ctx, t, opt);
    const v = G.view, lit = Mirror.data().finale, amount = lit ? 1 : 0.28 + Mirror.count() * 0.09;
    const sky = ctx.createLinearGradient(0, v.y0, 0, v.y1);
    sky.addColorStop(0, lit ? '#433184' : '#09082c'); sky.addColorStop(0.48, '#477daa'); sky.addColorStop(0.52, '#99dbe4'); sky.addColorStop(1, lit ? '#77509c' : '#171638');
    ctx.fillStyle = sky; ctx.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0);
    Art.stars(ctx, 137, 150, t, 390);
    for (const side of [-1, 1]) {
      ctx.save(); ctx.globalAlpha = 0.42;
      Art.ell(ctx, 640, 310, 310, 170); ctx.fillStyle = Art.rg(ctx, 640, 310, 310, side > 0 ? '#9ef5ff' : '#f0a8ff', 'rgba(0,0,0,0)', 0, 0); ctx.fill(); ctx.restore();
      break;
    }
    // Симметричные кристаллические острова.
    for (let i = 0; i < 7; i++) {
      const x = 60 + i * 195, h = 75 + (i * 47 % 130), w = 68 + (i % 3) * 18;
      ctx.save(); ctx.globalAlpha = amount;
      for (const flip of [-1, 1]) {
        ctx.save(); ctx.translate(x, 360); ctx.scale(1, flip);
        ctx.beginPath(); ctx.moveTo(-w, 0); ctx.lineTo(0, -h); ctx.lineTo(w, 0); ctx.closePath();
        ctx.fillStyle = i % 2 ? '#8ca5d8' : '#a47fc8'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#d9fbff'; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, -h); ctx.lineTo(12, 0); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.stroke(); ctx.restore();
      }
      ctx.restore();
    }
    ctx.save(); ctx.globalAlpha = 0.65; ctx.setLineDash([8, 15]); ctx.beginPath(); ctx.moveTo(v.x0, 360); ctx.lineTo(v.x1, 360); ctx.lineWidth = 3; ctx.strokeStyle = '#efffff'; ctx.stroke(); ctx.restore();
    World.ground(ctx, World.GROUND, t, pd.ground, pd.id);
    if (opt.beacon) Art.beacon(ctx, 1150, 505, 0.8, lit, t, pd.beacon);
    if (!opt.noDecor) {
      for (const [x, y, sc] of [[65, 610, 0.65], [1020, 585, 0.65], [1245, 665, 0.55]]) {
        ctx.save(); ctx.globalAlpha = amount; Art.crystal(ctx, x, y, sc, lit ? '#ff9ad5' : '#a9eaff'); ctx.restore();
        ctx.save(); ctx.globalAlpha = amount * 0.35; ctx.translate(0, 720); ctx.scale(1, -1); Art.crystal(ctx, x, y, sc, '#a9eaff'); ctx.restore();
      }
    }
    const rnd = Art.seeded(313);
    for (let i = 0; i < 30; i++) { const x = v.x0 + rnd() * (v.x1 - v.x0), y = rnd() * 550; Art.sparkle(ctx, x + Math.sin(t + i) * 8, y, 3 + rnd() * 6, i % 2 ? '#ffffff' : '#ffc8f0', amount); }
  };

  const oldDragon = Art.dragon;
  Art.dragon = function (ctx, x, y, s, o) {
    o = o || {};
    if (o.kind !== 'zerkalik') return oldDragon(ctx, x, y, s, o);
    const lit = Mirror.data().finale;
    ctx.save(); if (!lit) ctx.globalAlpha *= 0.82;
    oldDragon(ctx, x, y, s, Object.assign({}, o, { glow: lit || o.glow }));
    ctx.translate(x, y - 180 * s); ctx.scale(s, s);
    Art.sparkle(ctx, -52, -22, 14, '#ffffff', 0.9); Art.sparkle(ctx, 52, -22, 14, '#ffffff', 0.9);
    ctx.restore();
  };
})();

// Секрет на шлеме и головоломка с шестью отражёнными лучами.
G.scenes.mirrorAwaken = {
  enter() {
    if (!Mirror.available()) { G.go('map'); return; }
    this.i = 0; this.phase = 'story'; this.done = false;
    this.lines = [
      'Апчхи! Космик чихнул звёздочками. Одна прилипла прямо к шлему космонавта!',
      'Посмотри в блестящий шлем: там отражается незнакомая планета. Но позади — только пустой космос!',
      'На карте появилось созвездие без звёзд. Это отражение! Космик чувствует: через него можно пролететь.',
    ];
    this.rays = [0, 2, 5, 1, 6, 3]; this.target = [2, 4, 6, 1, 3, 5];
    UI.homeButton(this);
    this.nextBtn = UI.add(this, { x: 1190, y: 640, r: 50, icon: 'next', color: '#38d6c3', pulse: true, onTap: () => this.next() });
    Mirror.data().stage = 'riddle'; S.save(); Voice.say(this.lines[0]);
  },
  next() {
    if (this.phase !== 'story' || G.fadeDir) return;
    if (++this.i < this.lines.length) { Voice.say(this.lines[this.i]); return; }
    this.phase = 'rays'; this.nextBtn.hidden = true;
    Voice.say('Поворачивай шесть зеркал. Совмести каждый сплошной луч с его пунктирной подсказкой!');
  },
  down(x, y) {
    if (this.phase !== 'rays' || this.done) return;
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 3, px = 640 + Math.cos(a) * 245, py = 390 + Math.sin(a) * 205;
      if (Math.hypot(x - px, y - py) < 58) {
        this.rays[i] = (this.rays[i] + 1) % 8; Sound.chime(0.8 + i * 0.08); G.burst(px, py, { kind: 'star', n: 5, speed: 100 });
        if (this.rays.every((v, k) => v === this.target[k])) this.solve();
        return;
      }
    }
  },
  solve() {
    this.done = true; Sound.magic(); Sound.win();
    for (let i = 0; i < 8; i++) setTimeout(() => G.burst(M.rnd(300, 980), M.rnd(120, 620), { kind: 'star', n: 18, speed: 250 }), i * 140);
    Voice.say('Отражение стало настоящим созвездием! Космик открывает дорогу на Зазеркалье!');
    G.wait(2.8, () => { Mirror.open(); G.go('map', { reveal: 'mirror' }); });
  },
  draw(ctx) {
    const t = G.t;
    const v = G.view, g = ctx.createLinearGradient(0, v.y0, 0, v.y1); g.addColorStop(0, '#070522'); g.addColorStop(1, '#352465');
    ctx.fillStyle = g; ctx.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0); Art.stars(ctx, 404, 160, t);
    UI.text(ctx, 'Отражение без планеты', 640, 48, 36, '#e8dcff', 'center', true);
    if (this.phase === 'story') {
      Art.dragon(ctx, 900, 640, 0.72, { kind: 'kosmik', t, happy: true, look: -1 });
      Art.astronaut(ctx, 340, 650, 1.35, { t, anim: 'wave', at: t });
      // Увеличенный шлем-зеркало с планетой, которой нет за спиной.
      ctx.save(); Art.ell(ctx, 340, 315, 118, 108, '#172a55'); ctx.lineWidth = 8; ctx.strokeStyle = '#c8f8ff'; ctx.stroke(); ctx.clip();
      Art.planet(ctx, 340, 320, 58, '#8f6cf2', '#7ee8ff', 'rgba(255,255,255,0.6)');
      for (let i = 0; i < 7; i++) Art.sparkle(ctx, 270 + i * 24, 260 + (i % 3) * 50, 8, '#ffffff', 0.8);
      ctx.restore(); Art.roundStar(ctx, 440, 230, 22 + Math.sin(t * 4) * 3, '#fff28a', '#6a3a9a');
      Art.rr(ctx, 180, 70, 920, 105, 28); ctx.fillStyle = 'rgba(255,255,255,0.94)'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#8f6cf2'; ctx.stroke();
      UI.wrap(ctx, this.lines[this.i], 640, 114, 850, 26, '#34245f', 30);
      return;
    }
    const cx = 640, cy = 390;
    ctx.save(); ctx.globalAlpha = this.done ? 1 : 0.55; Art.planet(ctx, cx, cy, this.done ? 64 : 50, '#a985e8', '#74d8e8', 'rgba(255,255,255,0.7)'); ctx.restore();
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 3, x = cx + Math.cos(a) * 245, y = cy + Math.sin(a) * 205;
      const ta = this.target[i] * Math.PI / 4, ra = this.rays[i] * Math.PI / 4;
      ctx.save(); ctx.setLineDash([8, 10]); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(ta) * 150, y + Math.sin(ta) * 150); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.stroke(); ctx.restore();
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(ra) * 150, y + Math.sin(ra) * 150); ctx.lineWidth = 7; ctx.strokeStyle = this.rays[i] === this.target[i] ? '#fff59a' : '#7ee8ff'; ctx.stroke();
      Art.ell(ctx, x, y, 42, 42, '#34266f'); ctx.lineWidth = 5; ctx.strokeStyle = '#e8fcff'; ctx.stroke();
      ctx.save(); ctx.translate(x, y); ctx.rotate(ra); Art.rr(ctx, -5, -29, 10, 58, 5); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.restore();
      if (this.rays[i] === this.target[i]) Art.sparkle(ctx, x + 35, y - 35, 13, '#fff59a');
    }
    MG.hint(ctx, 'Нажимай на зеркала: сплошной луч → пунктирный', 90);
  },
};

// Короткие главы между новыми победами.
G.scenes.mirrorStory = {
  enter(args) {
    this.ch = M.clamp(args.chapter || 0, 0, MIRROR_CHAPTERS.length - 1); this.i = 0;
    UI.add(this, { x: 1190, y: 640, r: 50, icon: 'next', color: '#38d6c3', pulse: true, onTap: () => this.next() });
    this.say();
  },
  say() {
    const s = MIRROR_CHAPTERS[this.ch][this.i]; Voice.say(s.text);
    if (s.who === 'zerkalik') Sound.purr(1.4, { dragon: 'zerkalik' });
    if (s.who === 'kosmik') Sound.purr(1.4, { dragon: 'kosmik' });
  },
  next() {
    if (G.fadeDir) return;
    if (this.i + 1 < MIRROR_CHAPTERS[this.ch].length) { this.i++; this.say(); return; }
    Voice.stop();
    if (this.ch === 4) { G.go('mirrorFinale'); return; }
    Mirror.data().chapter = Math.max(Mirror.data().chapter, this.ch + 1); PS('mirror').visited = true; S.save(); G.go('home');
  },
  draw(ctx) {
    const t = G.t;
    World.bg(ctx, t, { planet: 'mirror', bright: true });
    const s = MIRROR_CHAPTERS[this.ch][this.i];
    Art.astronaut(ctx, 300, 625, 1.05, { t, anim: 'wave', at: t });
    Art.dragon(ctx, 760, 620, 0.82, { kind: 'zerkalik', t, happy: true, look: -1, mouth: s.who === 'zerkalik' && Math.sin(t * 12) > 0 ? 0.5 : 0 });
    ctx.save(); ctx.globalAlpha = 0.38; ctx.translate(1520, 0); ctx.scale(-1, 1); Art.dragon(ctx, 760, 620, 0.82, { kind: 'zerkalik', t, happy: true, look: -1 }); ctx.restore();
    Art.dragon(ctx, 1030, 610, 0.48, { kind: 'kosmik', t: t + 1, happy: true, flying: true, lift: 90 });
    const dark = s.who !== 'narrator';
    Art.rr(ctx, 130, 32, 1020, 142, 32); ctx.fillStyle = dark ? 'rgba(31,26,86,0.95)' : 'rgba(255,255,255,0.95)'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#c8f8ff'; ctx.stroke();
    if (dark) UI.text(ctx, s.who === 'kosmik' ? 'Космик' : 'Зеркалик', 175, 61, 23, '#fff3a0', 'left', false);
    UI.wrap(ctx, s.text, 640, 105, 930, 27, dark ? '#ffffff' : '#34245f', 31);
  },
};

// Финал: каждый из двенадцати маяков начинает светить в обе стороны.
G.scenes.mirrorFinale = {
  enter() {
    this.on = Array(12).fill(false); this.done = false; this.k = 0;
    this.nextBtn = UI.add(this, { x: 1190, y: 640, r: 50, icon: 'next', color: '#38d6c3', pulse: true, hidden: true, onTap: () => {
      Voice.stop();
      G.go(typeof Storm !== 'undefined' && Storm.available() && !Storm.data().open ? 'stormAwaken' : 'home');
    } });
    Voice.say('Нажми на каждый маяк, чтобы его луч светил в обе стороны!');
  },
  down(x, y) {
    if (this.done) return;
    for (let i = 0; i < 12; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 6, px = 640 + Math.cos(a) * 350, py = 390 + Math.sin(a) * 245;
      if (Math.hypot(x - px, y - py) < 48) {
        this.on[i] = true; Sound.chime(0.75 + i * 0.055); G.burst(px, py, { kind: 'star', n: 12, speed: 170 });
        if (this.on.every(Boolean)) this.solve(); return;
      }
    }
  },
  solve() {
    this.done = true; Mirror.finish(); Sound.magic(); Sound.win();
    G.tween(this, { k: 1 }, 2.4, G.ease.inOutQuad, () => { this.nextBtn.hidden = false; });
    for (let i = 0; i < 9; i++) setTimeout(() => G.burst(M.rnd(180, 1100), M.rnd(80, 580), { kind: 'confetti', n: 25, speed: 320 }), i * 180);
    Voice.say('Ура! Теперь свет летит в обе стороны. Зазеркалье обрело цвет, а Зеркалик стал полноценным жителем галактики!');
  },
  draw(ctx) {
    const t = G.t;
    World.bg(ctx, t, { planet: 'mirror', noDecor: true, bright: true });
    if (this.done) { ctx.save(); ctx.globalAlpha = this.k * 0.22; ctx.fillStyle = '#fff8d0'; ctx.fillRect(G.view.x0, G.view.y0, G.view.x1 - G.view.x0, G.view.y1 - G.view.y0); ctx.restore(); }
    Art.dragon(ctx, 640, 540, 0.62, { kind: 'zerkalik', t, happy: this.done, glow: this.done });
    UI.text(ctx, this.done ? 'Свет — всем!' : 'Разверни двенадцать лучей', 640, 696, 32, '#ffffff', 'center', true);
    for (let i = 0; i < 12; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 6, x = 640 + Math.cos(a) * 350, y = 390 + Math.sin(a) * 245;
      if (this.on[i]) {
        ctx.save(); ctx.globalAlpha = 0.65; ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * 100, y - Math.sin(a) * 100); ctx.lineTo(x + Math.cos(a) * 100, y + Math.sin(a) * 100); ctx.lineWidth = 9; ctx.strokeStyle = PLANETS[i].beacon[0]; ctx.stroke(); ctx.restore();
      }
      Art.ell(ctx, x, y, 29, 29, this.on[i] ? '#fff3a0' : '#4c467e'); ctx.lineWidth = 4; ctx.strokeStyle = '#ffffff'; ctx.stroke();
      Art.roundStar(ctx, x, y, 15, this.on[i] ? PLANETS[i].beacon[0] : '#a8a0c8', '#34245f');
      if (this.on[i]) { Art.sparkle(ctx, x - 36, y - 25, 10, '#ffffff'); Art.sparkle(ctx, x + 36, y + 25, 10, '#ffffff'); }
    }
    MG.bar(ctx, this.on.filter(Boolean).length / 12, 'Двусторонних маяков: ' + this.on.filter(Boolean).length + ' / 12', '#7ee8ff');
  },
};
