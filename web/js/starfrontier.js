// Звёздный рубеж: Топотуния, Лентосветия и Мерцания — три независимые истории.
'use strict';

const SF_COLORS = ['#ffd23f', '#7ee8ff', '#ff9ad5', '#41d982', '#b07cff', '#ff9a3c'];
const SF_POINTS = [[250, 230], [510, 200], [770, 230], [1030, 200], [375, 465], [850, 470]];
function sfLine(ctx, pts, color, width, dash) {
  if (!pts || pts.length < 2) return;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; if (dash) ctx.setLineDash(dash);
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach(p => ctx.lineTo(p[0], p[1]));
  ctx.lineWidth = width || 6; ctx.strokeStyle = color; ctx.stroke(); ctx.restore();
}
function sfBull(ctx, x, y, s, t, o) {
  o = o || {}; const happy = o.happy;
  ctx.save(); ctx.translate(x, y + Math.sin(t * 2) * 2); ctx.scale(s, s);
  Depth.shadow(ctx, 0, 5, 112, 20, 0.25);
  ctx.beginPath(); ctx.moveTo(-72, -105); ctx.quadraticCurveTo(-135, -100, -128 + Math.sin(t * 3) * 8, -35);
  ctx.lineWidth = 14; ctx.strokeStyle = '#875037'; ctx.stroke(); Art.ell(ctx, -128 + Math.sin(t * 3) * 8, -30, 17, 25, '#49354b');
  Art.ell(ctx, -10, -100, 100, 82, '#a96e48'); Art.ell(ctx, -20, -130, 78, 45, '#c68a58');
  for (const lx of [-65, 40]) { Art.rr(ctx, lx - 22, -75, 44, 80, 18); ctx.fillStyle = '#9a5e42'; ctx.fill(); Art.ell(ctx, lx, 3, 30, 13, '#423246'); }
  Art.ell(ctx, 65, -150, 73, 66, '#b87950');
  for (const side of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(65 + side * 43, -190); ctx.quadraticCurveTo(65 + side * 96, -238, 65 + side * 99, -174);
    ctx.quadraticCurveTo(65 + side * 74, -192, 65 + side * 35, -162); ctx.closePath(); ctx.fillStyle = '#fff0c8'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#765560'; ctx.stroke();
    Art.ell(ctx, 65 + side * 64, -157, 26, 15, '#a96e48', side * 0.35);
    Art.ell(ctx, 65 + side * 29, -164, 15, 19, '#ffffff'); Art.ell(ctx, 67 + side * 29, -162, 7, 11, '#315b68'); Art.ell(ctx, 69 + side * 29, -166, 3, 4, '#17314c'); Art.ell(ctx, 64 + side * 29, -170, 3, 3, '#ffffff');
  }
  Art.ell(ctx, 69, -116, 55, 35, '#e7b784'); Art.ell(ctx, 46, -120, 7, 9, '#65424b'); Art.ell(ctx, 91, -120, 7, 9, '#65424b');
  ctx.beginPath(); ctx.arc(69, -109, happy ? 25 : 17, 0.18, Math.PI - 0.18); ctx.lineWidth = 4; ctx.strokeStyle = '#65424b'; ctx.stroke();
  if (happy) { Art.ell(ctx, 24, -131, 13, 7, 'rgba(255,170,170,0.4)'); Art.ell(ctx, 113, -131, 13, 7, 'rgba(255,170,170,0.4)'); }
  ctx.restore();
}
function sfCat(ctx, x, y, s, t, o) {
  o = o || {}; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  Depth.shadow(ctx, -70, 4, 250, 20, 0.2);
  const wave = Math.sin(t * 1.8) * 9;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-315, -55 + wave); ctx.bezierCurveTo(-245, -150, -150, 5, -55, -85); ctx.quadraticCurveTo(5, -125, 58, -105);
  ctx.lineWidth = 75; ctx.strokeStyle = '#397bc5'; ctx.stroke(); ctx.lineWidth = 43; ctx.strokeStyle = '#f4fbff'; ctx.stroke();
  for (let i = 0; i < 8; i++) { const px = -285 + i * 46, py = -67 + Math.sin(i * 1.15 + t * 0.3) * 31; Art.ell(ctx, px, py, 7, 26, '#75bce8', -0.65); }
  for (const lx of [-170, -35]) { Art.rr(ctx, lx - 17, -54, 34, 60, 16); ctx.fillStyle = '#397bc5'; ctx.fill(); Art.ell(ctx, lx + 5, 4, 27, 11, '#f4fbff'); }
  ctx.beginPath(); ctx.moveTo(25, -151); ctx.lineTo(35, -220); ctx.lineTo(76, -175); ctx.closePath(); ctx.fillStyle = '#397bc5'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(105, -174); ctx.lineTo(146, -215); ctx.lineTo(145, -145); ctx.closePath(); ctx.fillStyle = '#397bc5'; ctx.fill();
  Art.ell(ctx, 86, -137, 75, 68, '#397bc5'); Art.ell(ctx, 90, -112, 52, 38, '#f4fbff');
  for (const side of [-1, 1]) { Art.ell(ctx, 86 + side * 28, -148, 16, 21, '#ffffff'); Art.ell(ctx, 89 + side * 28, -146, 8, 13, '#56b59f'); Art.ell(ctx, 90 + side * 28, -145, 4, 9, '#17314c'); Art.ell(ctx, 85 + side * 28, -154, 4, 4, '#ffffff'); }
  Art.heart(ctx, 90, -116, 12, '#31517d'); ctx.beginPath(); ctx.moveTo(90, -108); ctx.quadraticCurveTo(77, -95, 66, -106); ctx.moveTo(90, -108); ctx.quadraticCurveTo(103, -95, 114, -106); ctx.lineWidth = 3; ctx.strokeStyle = '#31517d'; ctx.stroke();
  for (const side of [-1, 1]) { ctx.beginPath(); ctx.moveTo(90 + side * 35, -112); ctx.lineTo(90 + side * 90, -120); ctx.moveTo(90 + side * 36, -101); ctx.lineTo(90 + side * 91, -91); ctx.lineWidth = 3; ctx.strokeStyle = '#d8fbff'; ctx.stroke(); }
  if (o.happy) Art.sparkle(ctx, 145, -190, 15, '#fff3a0'); ctx.restore();
}
function sfToken(ctx, kind, x, y, r, color, t, on) {
  ctx.save(); if (on === false) ctx.globalAlpha = 0.38;
  if (kind === 'bull') {
    Art.ell(ctx, x, y, r * 0.78, r, color); ctx.lineWidth = Math.max(2, r * 0.12); ctx.strokeStyle = '#6a4a56'; ctx.stroke();
    Art.ell(ctx, x, y + r * 0.55, r * 0.95, r * 0.25, color); Art.ell(ctx, x, y + r * 0.85, r * 0.18, r * 0.18, '#fff3a0');
  } else if (kind === 'cat') {
    ctx.beginPath(); ctx.moveTo(x - r, y); ctx.bezierCurveTo(x - r * 0.35, y - r, x + r * 0.35, y + r, x + r, y); ctx.lineWidth = r * 0.55; ctx.strokeStyle = color; ctx.stroke(); Art.roundStar(ctx, x + r * 0.75, y, r * 0.35, '#ffffff', '#397bc5');
  } else {
    ctx.save(); ctx.globalAlpha *= 0.24; Art.ell(ctx, x, y, r * 1.5, r * 1.5); ctx.fillStyle = Art.rg(ctx, x, y, r * 1.5, color, 'rgba(0,0,0,0)', 0, 0); ctx.fill(); ctx.restore();
    Art.roundStar(ctx, x, y, r * 0.72, color, '#4c4c82'); Art.sparkle(ctx, x + r * 0.45, y - r * 0.55, r * 0.25, '#ffffff');
  }
  ctx.restore();
}

const SF_CONFIG = {
  topotuniya: {
    short: 'Громик', kind: 'bull', color: '#ffd23f', done: 'Звёздный мост восстановлен',
    intro: [
      'Топотуния встречает нас гулким «Ту-ту-ту!». Это бык Громик: у него большие рога, добрые глаза и очень сильные копыта.',
      'Громик хотел починить звёздный мост одним ударом, но от стука разлетелись камни и замолчали колокольные холмы. Теперь он боится даже шагнуть.',
      'Сила нужна не только для ударов. Ею можно поднять камень, поддержать арку и бережно поставить её на место. Мы покажем это Громику вместе!',
      'Семь игр восстановят мост и колокольные холмы. Можно выбирать любые задания и ошибаться: всё уже сделанное останется на месте.'
    ],
    stories: {
      1: ['Первая арка встала на место! Громик заметил: когда он делает шаг медленно, земля не дрожит, а маленькие колокольчики отвечают мягким звоном.', 'Рядом с мостом нашлась карта старых троп. Оказывается, их строили не силой одного героя, а множеством аккуратных действий.'],
      2: ['Три части моста соединены! Громик перестал прятать копыта и сам попросил: «Покажи, где нужна моя сила, а где лучше просто поддержать».', 'На дальнем холме проснулись жители. Они не боятся Громика: они несут верёвки, семена и маленькие колокольчики для общего моста.'],
      3: ['Пять частей готовы! Осталось поднять центральную звезду моста. Громик уже знает: сначала слушать друзей, потом действовать.', 'Когда три опоры зазвенят вместе, Громик бережно поставит звезду в центр. Коснись её — и вся Топотуния услышит большой перезвон!']
    },
    finale: 'Ура! Громик поставил звезду без единого лишнего удара. Мост выдержал весь большой перезвон. Теперь бык знает: настоящая сила умеет беречь!',
    home: 'Громик: Я больше не боюсь своей силы. Я могу топать весело, а строить — осторожно!'
  },
  lentosvetiya: {
    short: 'Лента', kind: 'cat', color: '#7ee8ff', done: 'Острова соединены',
    intro: [
      'На Лентосветии парят сине-белые острова. Навстречу тянется-вытягивается кот Лента. Его тело такое длинное, что хвост остаётся на соседнем острове!',
      'Лента вздыхает: раньше он задевал хвостом чашки и путался в собственных лапах. А после ветра острова разлетелись, и кот решил спрятаться в клубок.',
      'Но посмотри: его длинное тело может стать мягким мостом! По нему перейдут жители, а светлые ленты покажут безопасный путь.',
      'Семь игр соединят острова и зажгут огни. Не нужно запоминать длинные ряды и торопиться: все найденные ленты и звёзды сохранятся.'
    ],
    stories: {
      1: ['Первый остров присоединился! Лента вытянулся ровно настолько, насколько нужно, а жители повесили на его сине-белую спинку маленькие фонарики.', 'Кот удивился: то, что раньше мешало, оказалось очень полезным. Только теперь он не один — друзья подсказывают, куда двигаться.'],
      2: ['Три острова уже обмениваются посылками! Лента научился сворачиваться мягкими петлями, чтобы пропускать летящие облака и не спотыкаться.', 'На дальнем острове нашёлся старый праздничный флаг. На нём кот с длинным телом держит не одну планету, а целую цепочку друзей.'],
      3: ['Пять участков светятся! Все острова видны, но между двумя самыми дальними ещё темно. Лента больше не хочет становиться короче — он хочет попробовать.', 'Осталось натянуть три световые ленты, перенести звезду в центр и коснуться общего огонька. Пусть фестиваль начнётся!']
    },
    finale: 'Получилось! Лента соединил самые дальние острова, и по его сине-белой спинке пробежали огни. Кот смеётся: «Моя длина — моя суперсила!»',
    home: 'Лента: Мур! Теперь я могу быть мостом, дорожкой и самой длинной гирляндой на празднике!'
  },
  mertsaniya: {
    short: 'Мерцай', kind: 'ghost', color: '#b8fff0', done: 'Рассвет вернулся',
    intro: [
      'За прозрачным туманом видна Мерцания. Оттуда выплывает дракон-призрак Мерцай: он светится, пролетает сквозь камни и оставляет звёздные искорки.',
      'Когда планета потемнела, Мерцай решил, что стал слишком незаметным. Он спрятал огоньки за дверями, чтобы никто не видел, как они мигают.',
      'Но призрачная форма — не беда. Мерцай может проходить сквозь стены, а когда дружит — становиться осязаемым, обниматься и переносить вещи.',
      'Семь игр вернут огоньки и рассвет. Мы не будем делать Мерцая «обычным»: поможем ему полюбить обе свои формы.'
    ],
    stories: {
      1: ['Первый огонёк выбрался из тумана! Мерцай прошёл сквозь закрытую дверь, а потом стал осязаемым и взял огонёк на лапы.', 'Впервые за долгое время дракон-призрак улыбнулся: оказывается, две формы могут помогать друг другу, а не спорить.'],
      2: ['Три световых следа соединились! Жители увидели, как Мерцай проносит ключи сквозь стены и бережно передаёт их тем, кто стоит снаружи.', 'На старой башне проявилась надпись: «Свет не обязан быть громким. Тихое мерцание тоже показывает дорогу».'],
      3: ['Пять участков Мерцании светятся! Мерцай уже не прячет свою прозрачность. Он сам предлагает: «Я пролечу внутри рассветного фонаря, а ты поможешь снаружи».', 'Нужно позвать три отражения, перенести рассветную звезду в фонарь и коснуться его. Мерцай останется призраком — счастливым и очень нужным.']
    },
    finale: 'Рассвет вернулся! Мерцай светится сквозь утренний туман, обнимает друзей в осязаемой форме и снова становится прозрачным — просто потому, что ему так нравится!',
    home: 'Мерцай: Я могу быть тихим огоньком и тёплым другом. Обе мои формы — это я!'
  }
};

const Starfrontier = {
  data(id) { return id ? S.data.starfrontier[id] : S.data.starfrontier; },
  available() { return Homeland.data().finale; },
  planet(id) { return STARFRONTIER_BY_ID[id]; },
  config(id) { return SF_CONFIG[id || S.data.planet]; },
  count(id) { const p = this.planet(id); return p.games.filter(g => (PS(p.id).games[g.scene] || 0) > 0).length; },
  finalDue(id) { const d = this.data(id); return d.open && d.met && !d.finale && this.count(id) >= 7; },
  introScene(id) { return 'frontierIntro_' + id; },
  homeScene(id) { return 'frontierHome_' + id; },
  storyScene(id) { return 'frontierStory_' + id; },
  finaleScene(id) { return 'frontierFinale_' + id; },
  open() {
    const root = this.data(); if (root.open) return; root.open = true;
    for (const p of STARFRONTIER_PLANETS) {
      const d = this.data(p.id); d.open = true; d.stage = 'awakened';
      if (!S.data.unlocked.includes(p.id)) S.data.unlocked.push(p.id);
      stat(p.frontier + 'Open');
    }
    stat('starfrontierOpen'); S.save(); Ach.check();
  },
  meet(id) { const d = this.data(id); d.open = true; d.met = true; d.stage = 'play'; PS(id).visited = true; S.save(); },
  afterWin(id, key) {
    const p = this.planet(id); if (!p || !p.games.some(g => g.scene === key)) return;
    const d = this.data(id); if (d.finale) { S.save(); Ach.check(); return; }
    const n = this.count(id), chapter = n >= 5 ? 3 : n >= 3 ? 2 : n >= 1 ? 1 : 0, from = G.scene;
    if (chapter > d.chapter) { d.chapter = chapter; d.pending = true; }
    d.stage = this.finalDue(id) ? 'finale' : 'play'; S.save(); Ach.check();
    G.wait(2.8, () => { if (G.scene !== from || d.finale) return; if (this.finalDue(id)) G.go(this.finaleScene(id)); else if (d.pending) G.go(this.storyScene(id), { chapter: d.chapter }); });
  },
  finish(id) {
    const d = this.data(id); if (d.finale) return;
    Object.assign(d, { finale: true, friend: true, pending: false, stage: 'done', chapter: 4 });
    S.save(); stat(pSafe(id).frontier + 'Done'); Ach.check();
  },
  homeLine(id) {
    const d = this.data(id), c = this.config(id), n = this.count(id);
    if (d.finale) return c.home;
    if (this.finalDue(id)) return 'Все семь частей истории готовы! Коснись сияющего сердца планеты и помоги ' + c.short + ' завершить начатое.';
    if (d.pending) return c.short + ' хочет рассказать новую главу. Коснись сияющего знака в центре!';
    return 'Готово заданий: ' + n + ' из 7. Выбирай любые игры в любом порядке — заработанное не исчезает.';
  },
  drawCharacter(ctx, id, x, y, s, t, o) {
    const kind = this.planet(id).frontier;
    if (kind === 'bull') sfBull(ctx, x, y, s, t, o);
    else if (kind === 'cat') sfCat(ctx, x, y, s, t, o);
    else Art.dragon(ctx, x, y, s, Object.assign({ kind: 'mertsai', t, glow: true }, o || {}));
  },
  drawPlanet(ctx, id, x, y, r, t) {
    const p = this.planet(id), d = this.data(id), kind = p.frontier;
    Depth.planet(ctx, x, y, r, p.sky[2], p.ground[1], kind === 'ghost' ? 'rgba(184,255,240,0.75)' : null, t);
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r - 2, 0, Math.PI * 2); ctx.clip();
    if (kind === 'bull') { for (let i = 0; i < 3; i++) sfToken(ctx, 'bull', x - r * 0.45 + i * r * 0.43, y + r * 0.12, r * 0.17, SF_COLORS[i], t, true); }
    else if (kind === 'cat') { ctx.beginPath(); ctx.moveTo(x - r, y + r * 0.3); ctx.bezierCurveTo(x - r * 0.4, y - r * 0.6, x + r * 0.2, y + r * 0.7, x + r, y - r * 0.25); ctx.lineWidth = r * 0.19; ctx.strokeStyle = '#f4fbff'; ctx.stroke(); }
    else { for (let i = 0; i < 5; i++) Art.sparkle(ctx, x + Math.cos(i * 1.3) * r * 0.55, y + Math.sin(i * 1.3) * r * 0.55, r * 0.12, i % 2 ? '#d8baff' : '#b8fff0'); }
    ctx.restore();
    if (d.finale) Art.roundStar(ctx, x + r * 0.55, y - r * 0.55, r * 0.18, '#fff3a0', '#5b3a8c');
  },
};
function pSafe(id) { return STARFRONTIER_BY_ID[id] || STARFRONTIER_PLANETS[0]; }

// Общий сигнал открывает сразу три маршрута: после этого миры проходятся в любом порядке.
G.scenes.starfrontierAwaken = {
  enter() {
    if (!Starfrontier.available()) { G.go('map'); return; }
    if (Starfrontier.data().open) { G.go('map', { reveal: BULL_PLANET.id }); return; }
    this.signals = []; this.phase = 0; this.pts = [[365, 285], [640, 185], [915, 285]]; UI.homeButton(this);
    Voice.say('После возвращения Шипуна домой за звёздами зажглись три новых сигнала. Коснись каждого и послушай, кто зовёт друзей!');
  },
  down(x, y) {
    if (this.phase === 0) {
      for (let i = 0; i < 3; i++) if (!this.signals.includes(i) && Math.hypot(x - this.pts[i][0], y - this.pts[i][1]) < 82) {
        this.signals.push(i); Sound.chime(0.8 + i * 0.15); G.burst(x, y, { kind: 'star', n: 14, colors: [SF_COLORS[i], '#ffffff'] });
        const names = ['Громик просит помочь с мостом', 'Лента зовёт на острова', 'Мерцай ищет потерянный рассвет'];
        Voice.say(this.signals.length === 3 ? 'Все три голоса услышаны! Коснись большой звёздный компас — откроются три самостоятельных маршрута!' : names[i] + '. Осталось сигналов: ' + (3 - this.signals.length) + '.');
        if (this.signals.length === 3) { this.phase = 1; Sound.magic(); }
        return;
      }
    } else if (this.phase === 1 && Math.hypot(x - 640, y - 445) < 135) {
      this.phase = 2; Starfrontier.open(); Sound.win(); G.burst(640, 445, { kind: 'confetti', n: 80, colors: SF_COLORS, speed: 330 });
      Voice.say('Звёздный рубеж открыт! Топотуния, Лентосветия и Мерцания ждут на звёздном поле. Можно лететь на любую планету первой!');
      G.wait(2.4, () => { if (G.scene === this) G.go('map', { reveal: BULL_PLANET.id }); });
    }
  },
  draw(ctx) {
    const t = G.t, v = G.view, bg = ctx.createLinearGradient(0, v.y0, 0, v.y1); bg.addColorStop(0, '#070923'); bg.addColorStop(1, '#44366f');
    ctx.fillStyle = bg; ctx.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0); Depth.layer(ctx, 0.2, () => Art.stars(ctx, 7717, 140, t));
    UI.text(ctx, this.phase === 0 ? 'Три голоса за звёздами: ' + this.signals.length + ' / 3' : this.phase === 1 ? 'Коснись звёздного компаса' : 'Три маршрута открыты!', 640, 55, 36, '#fff3c0', 'center', true);
    this.pts.forEach((p, i) => {
      const on = this.signals.includes(i); Starfrontier.drawPlanet(ctx, STARFRONTIER_PLANETS[i].id, p[0], p[1], 66, t + i);
      if (on) Art.roundStar(ctx, p[0] + 55, p[1] - 48, 16, '#fff3a0', '#4b396c'); else Art.sparkle(ctx, p[0], p[1], 75 + Math.sin(t * 4 + i) * 6, SF_COLORS[i]);
      UI.text(ctx, STARFRONTIER_PLANETS[i].name, p[0], p[1] + 105, 23, '#ffffff', 'center', true);
    });
    Art.ell(ctx, 640, 445, this.phase >= 1 ? 105 + Math.sin(t * 3) * 5 : 78, this.phase >= 1 ? 105 + Math.sin(t * 3) * 5 : 78, this.phase >= 1 ? '#6c5aa8' : '#393458');
    for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 3; ctx.beginPath(); ctx.moveTo(640, 445); ctx.lineTo(640 + Math.cos(a) * 76, 445 + Math.sin(a) * 76); ctx.lineWidth = 8; ctx.strokeStyle = SF_COLORS[i]; ctx.stroke(); }
    Art.roundStar(ctx, 640, 445, 43, this.phase >= 1 ? '#fff3a0' : '#777090', '#382d5a');
    if (this.phase === 1) Art.sparkle(ctx, 640, 445, 95, '#ffffff'); Depth.atmosphere(ctx, t);
  },
};

for (const p of STARFRONTIER_PLANETS) {
  const id = p.id;
  G.scenes[Starfrontier.introScene(id)] = {
    enter() {
      this.i = 0; this.lines = SF_CONFIG[id].intro; UI.homeButton(this);
      UI.add(this, { x: 1200, y: 620, r: 50, icon: 'next', color: SF_CONFIG[id].color, pulse: true, onTap: () => this.next() }); Voice.say(this.lines[0]);
    },
    next() { if (this.i < this.lines.length - 1) { this.i++; Voice.say(this.lines[this.i]); } else { Starfrontier.meet(id); G.go('home'); } },
    down(x, y) { if (y > 505 && x > 110 && x < 1150) this.next(); },
    draw(ctx) {
      const t = G.t; World.bg(ctx, t, { noDecor: true, noBeacon: true });
      Starfrontier.drawCharacter(ctx, id, id === CAT_PLANET.id ? 400 : 350, 495, id === CAT_PLANET.id ? 0.85 : 0.78, t, { happy: this.i >= 2 });
      Art.astronaut(ctx, 950, 510, 0.9, { t, anim: 'wave', at: t });
      Art.rr(ctx, 110, 500, 1060, 175, 34); ctx.fillStyle = 'rgba(255,252,240,0.97)'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = SF_CONFIG[id].color; ctx.stroke();
      UI.wrap(ctx, this.lines[this.i], 640, 538, 970, 23, '#3d3455', 31);
    },
  };
  G.scenes[Starfrontier.storyScene(id)] = {
    enter(args) {
      this.ch = M.clamp((args && args.chapter) || Starfrontier.data(id).chapter, 1, 3); this.i = 0; Starfrontier.data(id).pending = false; S.save(); UI.homeButton(this);
      UI.add(this, { x: 1200, y: 620, r: 50, icon: 'next', color: SF_CONFIG[id].color, pulse: true, onTap: () => this.next() }); Voice.say(SF_CONFIG[id].stories[this.ch][0]);
    },
    next() { if (this.i === 0) { this.i = 1; Voice.say(SF_CONFIG[id].stories[this.ch][this.i]); } else G.go('home'); },
    down(x, y) { if (y > 515 && x > 100 && x < 1160) this.next(); },
    draw(ctx) {
      const t = G.t; World.bg(ctx, t, { noDecor: true, noBeacon: true });
      Starfrontier.drawCharacter(ctx, id, id === CAT_PLANET.id ? 390 : 330, 495, id === CAT_PLANET.id ? 0.78 : 0.72, t, { happy: true });
      for (let i = 0; i < this.ch + 1; i++) sfToken(ctx, p.frontier, 780 + i * 95, 370 - (i % 2) * 35, 25, SF_COLORS[i], t + i, true);
      Art.rr(ctx, 100, 505, 1080, 170, 32); ctx.fillStyle = 'rgba(255,252,240,0.97)'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = SF_CONFIG[id].color; ctx.stroke();
      UI.text(ctx, 'Глава ' + this.ch + ' • ' + p.name, 640, 90, 35, '#fff3c0', 'center', true); UI.wrap(ctx, SF_CONFIG[id].stories[this.ch][this.i], 640, 543, 990, 23, '#3d3455', 31);
    },
  };
  G.scenes[Starfrontier.finaleScene(id)] = {
    enter() {
      this.replay = Starfrontier.data(id).finale; this.phase = this.replay ? 3 : 0; this.points = [false, false, false]; if (this.replay) this.points.fill(true);
      this.cx = 1050; this.cy = 465; this.drag = false; UI.homeButton(this);
      this.nextBtn = UI.add(this, { x: 1200, y: 620, r: 50, icon: 'next', color: '#41d982', pulse: true, hidden: !this.replay, onTap: () => G.go('home') });
      Voice.say(this.replay ? SF_CONFIG[id].finale : 'Финал истории! Сначала коснись трёх светящихся опор. Каждая сохранит свою часть общего дела.');
    },
    down(x, y) {
      const pts = [[350, 340], [640, 250], [930, 340]];
      if (this.phase === 0) {
        for (let i = 0; i < 3; i++) if (!this.points[i] && Math.hypot(x - pts[i][0], y - pts[i][1]) < 85) {
          this.points[i] = true; this.score = (this.score || 0) + 1; Sound.chime(0.85 + i * 0.15); G.burst(x, y, { kind: 'star', n: 14, colors: [SF_COLORS[i], '#ffffff'] });
          if (this.points.every(Boolean)) { this.phase = 1; Voice.say('Все три опоры готовы! Теперь перенеси сияющую звезду справа в большой круг в центре.'); }
          return;
        }
      } else if (this.phase === 1 && Math.hypot(x - this.cx, y - this.cy) < 85) this.drag = true;
      else if (this.phase === 2 && Math.hypot(x - 640, y - 355) < 145) {
        this.phase = 3; Starfrontier.finish(id); this.nextBtn.hidden = false; Sound.win(); G.burst(640, 350, { kind: 'confetti', n: 95, colors: SF_COLORS, speed: 350 }); Voice.say(SF_CONFIG[id].finale);
      }
    },
    move(x, y) { if (this.drag) { this.cx = M.clamp(x, 90, 1190); this.cy = M.clamp(y, 150, 580); } },
    up(x, y) {
      if (!this.drag) return; this.move(x, y); this.drag = false;
      if (Math.hypot(this.cx - 640, this.cy - 355) < 135) { this.cx = 640; this.cy = 355; this.phase = 2; Sound.magic(); Voice.say('Звезда на месте! Коснись большого светящегося сердца планеты и заверши историю!'); }
      else { this.cx = 1050; this.cy = 465; Sound.boing(); Voice.say('Перенеси звезду в большой круг в центре. Можно попробовать ещё раз, ничего не потеряется!'); }
    },
    draw(ctx) {
      const t = G.t; World.bg(ctx, t, { noDecor: true, noBeacon: true });
      UI.text(ctx, this.phase === 0 ? 'Три общие опоры: ' + this.points.filter(Boolean).length + ' / 3' : this.phase === 1 ? 'Перенеси звезду в центр' : this.phase === 2 ? 'Коснись сердца планеты' : SF_CONFIG[id].done + '!', 640, 53, 35, '#fff3c0', 'center', true);
      const pts = [[350, 340], [640, 250], [930, 340]];
      pts.forEach((q, i) => { ctx.save(); ctx.setLineDash([9, 8]); Art.ell(ctx, q[0], q[1], 70 + Math.sin(t * 4 + i) * 4, 70 + Math.sin(t * 4 + i) * 4); ctx.lineWidth = 6; ctx.strokeStyle = this.points[i] ? '#fff3a0' : SF_COLORS[i]; ctx.stroke(); ctx.restore(); sfToken(ctx, p.frontier, q[0], q[1], 32, this.points[i] ? '#fff3a0' : SF_COLORS[i], t + i, true); });
      ctx.save(); ctx.globalAlpha = this.phase >= 2 ? 0.65 : 0.2; Art.ell(ctx, 640, 355, 150, 150); ctx.fillStyle = Art.rg(ctx, 640, 355, 160, SF_CONFIG[id].color, 'rgba(0,0,0,0)', 0, 0); ctx.fill(); ctx.restore();
      Art.ell(ctx, 640, 355, 102, 102, this.phase >= 2 ? '#fff3a0' : '#4c466c'); Art.roundStar(ctx, 640, 355, this.phase >= 2 ? 65 : 45, this.phase >= 2 ? '#ffffff' : '#827a9c', '#5b4678');
      if (this.phase === 1 || this.drag) { Art.roundStar(ctx, this.cx, this.cy, 43, '#fff3a0', SF_CONFIG[id].color); Art.sparkle(ctx, this.cx, this.cy, 57, '#ffffff'); }
      Starfrontier.drawCharacter(ctx, id, id === CAT_PLANET.id ? 330 : 250, 635, id === CAT_PLANET.id ? 0.58 : 0.55, t, { happy: this.phase >= 2, solid: this.phase >= 2 });
      if (this.phase < 3) { Art.rr(ctx, 285, 100, 710, 52, 26); ctx.fillStyle = 'rgba(28,22,60,0.82)'; ctx.fill(); UI.text(ctx, this.phase === 0 ? 'Касайся трёх кругов в любом порядке' : this.phase === 1 ? 'Перетащи звезду справа в центральный круг' : 'Большая звезда в центре уже сияет', 640, 133, 22, '#ffffff', 'center', false); }
    },
  };
}

for (const p of STARFRONTIER_PLANETS) {
  const id = p.id;
  G.scenes[Starfrontier.homeScene(id)] = {
    enter() {
      if (!Starfrontier.data(id).open) { G.go('map'); return; }
      S.data.planet = id; PS(id).visited = true; S.save(); Sound.preload(); this.busy = false; this.bc = { light: 0 };
      const games = p.games, step = 100, x0 = 640 - (games.length - 1) * step / 2;
      games.forEach((game, i) => UI.add(this, { x: x0 + i * step, y: 674, r: 40, icon: game.icon, color: game.color, bob: true, iconScale: 1.05, onTap: () => { Voice.stop(); G.go(game.scene); } }));
      const tx = i => G.view.x0 + 52 + i * 78;
      UI.add(this, { x: tx(0), y: 56, r: 33, icon: S.data.music ? 'music' : 'musicOff', color: '#38d6c3', onTap() { Sound.setMusic(!S.data.music); this.icon = S.data.music ? 'music' : 'musicOff'; } });
      this.mapBtn = UI.add(this, { x: tx(1), y: 56, r: 33, icon: 'galaxy', color: '#8f6cf2', onTap: () => { Voice.stop(); G.go('map'); } });
      UI.add(this, { x: tx(2), y: 56, r: 33, icon: 'book', color: '#ff9a3c', onTap: () => { Voice.stop(); G.go(Starfrontier.introScene(id)); } });
      UI.add(this, { x: tx(3), y: 56, r: 33, icon: 'trophy', color: '#ff7eb6', onTap: () => { Voice.stop(); G.go('ach'); } });
      UI.add(this, { x: tx(4), y: 56, r: 33, icon: 'memory', color: '#7ee8ff', pulse: true, onTap: () => { Voice.stop(); G.go('adventures'); } });
      this.updBtn = UI.add(this, { x: tx(5), y: 56, r: 33, icon: 'update', color: '#41d982', pulse: true, hidden: !G.updateReady, onTap: () => { if (window.Android && Android.reload) Android.reload(); else location.reload(); } });
      this.beaconBtn = UI.add(this, { x: 640, y: 155, w: 400, h: 72, label: 'Зажечь маяк!', icon: 'star', iconX: -150, fontSize: 28, color: '#ffb23a', pulse: true, hidden: true, onTap: () => this.lightBeacon() });
      this.finaleBtn = UI.add(this, { x: 640, y: 155, w: 400, h: 72, label: 'Сыграть финал', icon: 'glow', iconX: -150, fontSize: 27, color: SF_CONFIG[id].color, pulse: true, hidden: true, onTap: () => G.go(Starfrontier.finaleScene(id)) });
      setTimeout(() => { if (G.scene !== this || this.busy) return; if (Starfrontier.finalDue(id)) G.go(Starfrontier.finaleScene(id)); else if (Starfrontier.data(id).pending) G.go(Starfrontier.storyScene(id), { chapter: Starfrontier.data(id).chapter }); else this.hello(); }, 850);
    },
    hello() {
      if (G.scene !== this || this.busy) return; const d = Starfrontier.data(id), ps = PS(id);
      if (d.finale && !ps.beacon) { const left = Math.max(0, BEACON_GOAL - (ps.earned || 0)); Voice.say(left ? 'История завершена! Для местного маяка осталось собрать ' + left + ' ' + p.treatGen + '. Можно повторять любимые игры.' : 'Всё собрано! Нажми большую кнопку и зажги маяк ' + p.name + '!'); return; }
      Voice.say(Starfrontier.homeLine(id));
    },
    down(x, y) {
      if (this.busy) return;
      if (Math.hypot(x - 640, y - 410) < 135) { Sound.chime(1.15); if (Starfrontier.data(id).pending) return G.go(Starfrontier.storyScene(id), { chapter: Starfrontier.data(id).chapter }); if (Starfrontier.finalDue(id) || Starfrontier.data(id).finale) return G.go(Starfrontier.finaleScene(id)); Voice.say('Это сердце истории. Оно раскроется после семи разных игр!'); return; }
      if (Math.abs(x - 180) < 75 && y > 330 && y < 585) { this.tapBeacon(); return; }
      const charX = id === CAT_PLANET.id ? 955 : 930;
      if (Math.abs(x - charX) < (id === CAT_PLANET.id ? 250 : 130) && y > 285 && y < 625) { Sound.pop(1.05); Voice.say(Starfrontier.homeLine(id)); }
    },
    tapBeacon() {
      const ps = PS(id), left = Math.max(0, BEACON_GOAL - (ps.earned || 0)); Sound.chime(ps.beacon ? 1.2 : 0.7);
      if (!Starfrontier.data(id).finale) return Voice.say('Сначала заверши семь игр и интерактивный финал. Потом можно будет собирать угощения для маяка!');
      if (ps.beacon) return Voice.say(p.beaconText); if (!left) return this.lightBeacon(); Voice.say('Для маяка нужно ещё ' + left + ' ' + p.treatGen + '. Выбирай любимые игры!');
    },
    lightBeacon() {
      const ps = PS(id); if (ps.beacon || this.busy || !Starfrontier.data(id).finale || (ps.earned || 0) < BEACON_GOAL) return;
      ps.beacon = true; this.bc.light = 0; S.save(); stat('beacons'); this.busy = true; Sound.magic(); G.tween(this.bc, { light: 1 }, 1.7, G.ease.inOutQuad, () => { this.busy = false; });
      for (let i = 0; i < 6; i++) setTimeout(() => { G.burst(M.rnd(250, 1050), M.rnd(120, 390), { kind: 'star', n: 20, colors: SF_COLORS, speed: 280, g: -20 }); Sound.chime(M.rnd(0.8, 1.4)); }, i * 280); Voice.say(p.beaconText);
    },
    update() {
      this.updBtn.hidden = !G.updateReady; const ps = PS(id); this.beaconBtn.hidden = !(!ps.beacon && Starfrontier.data(id).finale && (ps.earned || 0) >= BEACON_GOAL && !this.busy);
      this.finaleBtn.hidden = !(Starfrontier.data(id).finale && this.beaconBtn.hidden && !this.busy);
      this.mapBtn.pulse = Starfrontier.available() && !Starfrontier.data().open;
    },
    draw(ctx) {
      const t = G.t, d = Starfrontier.data(id); World.bg(ctx, t, { noBeacon: true });
      Art.beacon(ctx, 180, 535, 0.66, PS(id).beacon, t, p.beacon);
      const value = d.finale ? (PS(id).earned || 0) : Starfrontier.count(id), goal = d.finale ? BEACON_GOAL : 7;
      if (!PS(id).beacon) { Art.rr(ctx, 115, 488, 130, 40, 18); ctx.fillStyle = 'rgba(28,24,60,0.76)'; ctx.fill(); UI.text(ctx, Math.min(goal, value) + ' / ' + goal, 180, 515, 22, '#fff3c0', 'center', true); }
      ctx.save(); ctx.globalAlpha = d.finale ? 0.55 : 0.2 + Starfrontier.count(id) * 0.05; Art.ell(ctx, 640, 410, 130, 130); ctx.fillStyle = Art.rg(ctx, 640, 410, 140, SF_CONFIG[id].color, 'rgba(0,0,0,0)', 0, 0); ctx.fill(); ctx.restore();
      Art.ell(ctx, 640, 410, 86, 86, d.finale ? '#fff3a0' : '#514b72'); Art.roundStar(ctx, 640, 410, 52, d.finale ? '#ffffff' : SF_CONFIG[id].color, '#554470');
      for (let i = 0; i < 7; i++) { const a = i * Math.PI * 2 / 7; sfToken(ctx, p.frontier, 640 + Math.cos(a) * 115, 410 + Math.sin(a) * 115, 12, SF_COLORS[i % SF_COLORS.length], t + i, i < Starfrontier.count(id) || d.finale); }
      Starfrontier.drawCharacter(ctx, id, id === CAT_PLANET.id ? 955 : 930, 615, id === CAT_PLANET.id ? 0.76 : 0.72, t, { happy: d.finale, solid: true });
      Art.astronaut(ctx, 390, 615, 0.75, { t, anim: d.finale ? 'wave' : 'idle', at: t });
      if (this.bc.light > 0 && this.bc.light < 1) { ctx.save(); ctx.globalAlpha = Math.sin(this.bc.light * Math.PI) * 0.5; ctx.fillStyle = '#fffbd8'; ctx.fillRect(G.view.x0, G.view.y0, G.view.x1 - G.view.x0, G.view.y1 - G.view.y0); ctx.restore(); }
    },
    drawTop(ctx) { UI.drawCounterTopRight(ctx); ctx.save(); ctx.globalAlpha = 0.5; UI.text(ctx, p.name + ' • ' + SF_CONFIG[id].short, G.view.x1 - 18, G.view.y1 - 18, 17, '#ffffff', 'right', false); ctx.restore(); },
  };
}

// Призрачная форма Мерцая сохраняется после финала; для объятий можно передать solid:true.
(function () {
  const oldDragon = Art.dragon;
  Art.dragon = function (ctx, x, y, s, o) {
    o = o || {}; if (o.kind !== 'mertsai') return oldDragon(ctx, x, y, s, o);
    ctx.save(); ctx.globalAlpha *= o.solid ? 0.94 : 0.68 + Math.sin((o.t || 0) * 2.2) * 0.06;
    oldDragon(ctx, x, y, s, Object.assign({}, o, { glow: true }));
    ctx.globalAlpha = 1; Art.sparkle(ctx, x - 52 * s, y - 190 * s, 9 * s, '#b8fff0'); Art.sparkle(ctx, x + 65 * s, y - 120 * s, 8 * s, '#d8baff'); ctx.restore();
  };
  const oldBg = World.bg;
  World.bg = function (ctx, t, opt) {
    opt = opt || {}; const pd = PLANET_BY_ID[opt.planet || S.data.planet];
    if (!pd || !pd.frontier) return oldBg.call(World, ctx, t, opt);
    const id = pd.id, kind = pd.frontier, life = Starfrontier.data(id).finale ? 1 : Starfrontier.count(id) / 7, v = G.view;
    const sky = ctx.createLinearGradient(0, v.y0, 0, v.y1);
    if (kind === 'bull') { sky.addColorStop(0, Art.mix('#17284c', '#647fc0', life)); sky.addColorStop(1, Art.mix('#9b7890', '#ffd89a', life)); }
    else if (kind === 'cat') { sky.addColorStop(0, Art.mix('#142a62', '#477bd8', life)); sky.addColorStop(1, Art.mix('#6c7fb0', '#d8fbff', life)); }
    else { sky.addColorStop(0, Art.mix('#080c30', '#454888', life)); sky.addColorStop(1, Art.mix('#555979', '#a9e8dd', life)); }
    ctx.fillStyle = sky; ctx.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0);
    Depth.layer(ctx, 0.18, () => Art.stars(ctx, kind === 'bull' ? 8101 : kind === 'cat' ? 8102 : 8103, 100, t, 390));
    Depth.layer(ctx, 0.32, () => {
      if (kind === 'cat') for (let i = 0; i < 7; i++) { const x = 80 + i * 205, y = 390 + (i % 3) * 55; Art.ell(ctx, x, y, 100, 30, Art.mix('#546d9f', '#d8fbff', life)); Art.ell(ctx, x, y + 12, 80, 18, '#6687b8'); }
      else { World.ridge(ctx, 470, kind === 'bull' ? 0.009 : 0.013, 35, pd.mount2, 1, false); World.ridge(ctx, 535, 0.018, 22, pd.mount, 1, false); }
    });
    Depth.layer(ctx, 0.55, () => {
      if (kind === 'bull') for (let i = 0; i < 6; i++) { const x = 90 + i * 225; Art.ell(ctx, x, 505, 110, 75, Art.mix('#5c6b63', '#a6d779', life)); sfToken(ctx, 'bull', x, 430, 24, i / 6 < life ? SF_COLORS[i] : '#756f83', t + i, true); }
      else if (kind === 'ghost') for (let i = 0; i < 8; i++) { const x = 70 + i * 175, y = 420 + (i % 2) * 55; Art.rr(ctx, x - 38, y - 90, 76, 100, 35); ctx.fillStyle = i / 8 < life ? 'rgba(184,255,240,0.32)' : 'rgba(45,43,80,0.35)'; ctx.fill(); Art.roundStar(ctx, x, y - 35, 15, i / 8 < life ? '#b8fff0' : '#6e6a8c', '#464369'); }
    });
    Depth.haze(ctx, t);
    ctx.beginPath(); ctx.moveTo(v.x0 - 30, 585); ctx.quadraticCurveTo(320, 520, 640, 585); ctx.quadraticCurveTo(960, 520, v.x1 + 30, 570); ctx.lineTo(v.x1 + 30, v.y1 + 30); ctx.lineTo(v.x0 - 30, v.y1 + 30); ctx.closePath(); ctx.fillStyle = pd.ground[1]; ctx.fill();
    if (kind === 'bull') { sfLine(ctx, [[250, 590], [490, 555], [790, 560], [1050, 590]], life > 0.5 ? '#fff3a0' : '#756f83', 24); for (let i = 0; i < 7; i++) Art.roundStar(ctx, 300 + i * 110, 563 + Math.sin(i) * 10, 10, i / 7 < life ? '#ffd23f' : '#69677a', '#4a405b'); }
    else if (kind === 'cat') { sfLine(ctx, [[50, 570], [350, 540], [640, 580], [950, 535], [1230, 570]], '#397bc5', 28); sfLine(ctx, [[50, 570], [350, 540], [640, 580], [950, 535], [1230, 570]], life > 0 ? '#f4fbff' : '#9cb5ca', 11); }
    else for (let i = 0; i < 15; i++) Art.sparkle(ctx, 40 + i * 90, 545 + Math.sin(t * 1.2 + i) * 24, 7 + i % 3, i / 15 < life ? '#b8fff0' : '#706e96');
    Depth.atmosphere(ctx, t); if (!opt.noDecor) Depth.foreground(ctx, t, pd);
  };
})();
