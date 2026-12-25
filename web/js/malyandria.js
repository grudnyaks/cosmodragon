// Маляндрия: планета-черновик, которую ребёнок достраивает собственными рисунками.
'use strict';

const MAL_NAMES = ['Маляндрия', 'Рисундрия', 'Чудография'];
const MAL_COLORS = ['#ff7eb6', '#ffd23f', '#41d982', '#7ee8ff', '#b07cff', '#ff9a3c'];
const MAL_SHAPES = ['star', 'heart', 'dot'];
const MAL_IDEA_POINTS = [[350, 300], [560, 225], [760, 225], [950, 310]];

function malPoint(p) {
  if (!Array.isArray(p) || p.length < 2 || !Number.isFinite(Number(p[0])) || !Number.isFinite(Number(p[1]))) return null;
  return [Math.round(M.clamp(Number(p[0]), 0, 1280)), Math.round(M.clamp(Number(p[1]), 0, 700))];
}
function malPath(p, max) {
  return (Array.isArray(p) ? p : []).slice(0, max || 28).map(malPoint).filter(Boolean);
}
function malPaths(p, n, max) {
  return (Array.isArray(p) ? p : []).slice(0, n).map(v => malPath(v, max)).filter(v => v.length > 1);
}
function malStroke(ctx, pts, color, width, dash) {
  if (!pts || pts.length < 2) return;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.lineWidth = width || 7; ctx.strokeStyle = color || '#6b4b88'; ctx.stroke(); ctx.restore();
}
function malLength(pts) {
  let n = 0; for (let i = 1; i < pts.length; i++) n += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return n;
}
function malSimplify(pts, max) {
  if (pts.length <= max) return pts.map(p => [Math.round(p[0]), Math.round(p[1])]);
  const out = [];
  for (let i = 0; i < max; i++) { const p = pts[Math.round(i * (pts.length - 1) / (max - 1))]; out.push([Math.round(p[0]), Math.round(p[1])]); }
  return out;
}
function malPaperHill(ctx, y, color, seed, width) {
  const v = G.view;
  ctx.save(); ctx.shadowColor = 'rgba(48,28,75,0.25)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 9;
  ctx.beginPath(); ctx.moveTo(v.x0 - 40, G.view.y1 + 30);
  for (let x = v.x0 - 40; x <= v.x1 + 40; x += 28) ctx.lineTo(x, y + Math.sin(x * 0.009 + seed) * 24 + Math.sin(x * 0.021 + seed) * 8);
  ctx.lineTo(v.x1 + 40, G.view.y1 + 30); ctx.closePath(); ctx.fillStyle = color; ctx.fill(); ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.6; ctx.beginPath();
  for (let x = v.x0 - 40; x <= v.x1 + 40; x += 28) { const yy = y + Math.sin(x * 0.009 + seed) * 24 + Math.sin(x * 0.021 + seed) * 8; x === v.x0 - 40 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); }
  ctx.lineWidth = width || 3; ctx.strokeStyle = '#7d6496'; ctx.stroke(); ctx.restore();
}

const Malyandria = {
  data() { return S.data.malyandria; },
  available() { return Invisible.data().finale; },
  normalize() {
    const d = this.data(), def = S.malyandriaDefaults();
    d.portal = Object.assign(def.portal, d.portal || {});
    d.creations = Object.assign(def.creations, d.creations || {});
    d.chapter = M.clamp(Math.floor(Number(d.chapter) || 0), 0, 4);
    if (!MAL_NAMES.includes(d.worldName)) d.worldName = 'Маляндрия';
    MALYANDRIA_PLANET.name = d.worldName;
    d.portal.star = malPath(d.portal.star, 36);
    d.portal.door = MAL_COLORS.includes(d.portal.door) ? d.portal.door : '';
    d.portal.constellation = malPath(d.portal.constellation, 5);
    const c = d.creations, hex = v => /^#[0-9a-f]{6}$/i.test(v || '');
    c.hills = (Array.isArray(c.hills) ? c.hills : []).filter(hex).slice(0, 6);
    c.bridges = malPaths(c.bridges, 3, 28);
    c.mixes = (Array.isArray(c.mixes) ? c.mixes : []).filter(v => typeof v === 'string' && /^[0-3]-[0-3]$/.test(v)).slice(0, 4);
    c.flag = (Array.isArray(c.flag) ? c.flag : []).slice(0, 12).map(o => {
      const p = malPoint(o && [o.x, o.y]); if (!p) return null;
      return { x: p[0], y: p[1], shape: MAL_SHAPES.includes(o.shape) ? o.shape : 'star', color: hex(o.color) ? o.color : '#ff7eb6' };
    }).filter(Boolean);
    c.stars = malPath(c.stars, 7);
    c.islands = (Array.isArray(c.islands) ? c.islands : []).slice(0, 5).map(o => {
      const p = malPoint(o && [o.x, o.y]); if (!p) return null;
      return { x: p[0], y: p[1], shape: M.clamp(Math.floor(Number(o.shape) || 0), 0, 2), color: hex(o.color) ? o.color : '#b8e6d0' };
    }).filter(Boolean);
    c.creatures = malPaths(c.creatures, 3, 24);
  },
  remember(kind, value) {
    const c = this.data().creations;
    if (!Object.prototype.hasOwnProperty.call(c, kind)) return;
    c[kind] = value; this.normalize(); S.save();
  },
  mapPlanets() {
    const list = Invisible.mapPlanets();
    return this.data().open ? list.concat([MALYANDRIA_PLANET]) : list;
  },
  count() { return MALYANDRIA_PLANET.games.filter(g => (PS(MALYANDRIA_PLANET.id).games[g.scene] || 0) > 0).length; },
  finalDue() { const d = this.data(); return d.open && d.met && !d.finale && this.count() >= 7; },
  afterWin(key) {
    if (!MALYANDRIA_PLANET.games.some(g => g.scene === key)) return;
    const d = this.data(); if (d.finale) { Ach.check(); S.save(); return; }
    const n = this.count(), chapter = n >= 5 ? 3 : n >= 3 ? 2 : n >= 1 ? 1 : 0, from = G.scene;
    if (chapter > d.chapter) { d.chapter = chapter; d.pending = true; }
    d.stage = this.finalDue() ? 'finale' : 'play'; Ach.check(); S.save();
    G.wait(2.8, () => {
      if (G.scene !== from || d.finale) return;
      if (this.finalDue()) G.go('malyandriaFinale');
      else if (d.pending) G.go('malyandriaStory', { chapter: d.chapter });
    });
  },
  open() {
    const d = this.data(); if (d.open) return;
    d.open = true; d.stage = 'awakened';
    if (!S.data.unlocked.includes(MALYANDRIA_PLANET.id)) S.data.unlocked.push(MALYANDRIA_PLANET.id);
    stat('malyandriaOpen'); Ach.check(); S.save();
  },
  meet() {
    const d = this.data(); d.met = true; d.stage = d.finale ? 'done' : 'play'; if (d.finale) { d.pending = false; d.chapter = 4; } PS(MALYANDRIA_PLANET.id).visited = true; S.save();
  },
  finish() {
    const d = this.data(); if (d.finale) return;
    d.finale = true; d.pending = false; d.stage = 'done'; d.chapter = 4;
    MALYANDRIA_PLANET.name = d.worldName; stat('malyandriaDone'); Ach.check(); S.save();
  },
  homeLine() {
    const d = this.data(), n = this.count();
    if (d.finale) return Care.name('mazok') + ': Здесь нет неправильных рисунков! Выбирай любую игру и добавь планете новую деталь.';
    if (this.finalDue()) return 'Все твои идеи ожили! Нажми на большой лист у мольберта — пора дать жителям их собственные карандаши.';
    if (d.pending) return 'Мазок придумал новую главу. Нажми на большой лист у мольберта!';
    return 'Творческие находки: ' + n + ' из 7. Рисуй, смешивай и украшай — любой твой вариант подходит!';
  },
  planet(ctx, x, y, r, t) {
    Depth.planet(ctx, x, y, r, '#fff8e8', '#bca5d2', 'rgba(255,214,236,0.8)', t);
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r - 2, 0, Math.PI * 2); ctx.clip();
    ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.arc(x - r * 0.1, y + r * 0.1, r * 0.7, 0.2, 2.5); ctx.lineWidth = 2.5; ctx.strokeStyle = '#775b91'; ctx.stroke();
    ctx.restore(); Art.roundStar(ctx, x + r * 0.28, y - r * 0.3, r * 0.24, '#ff9ad5', '#694b82');
  },
  hideout(ctx, x, y, s, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    Depth.shadow(ctx, 0, 4, 92, 17, 0.2);
    ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.strokeStyle = '#8b5d75';
    ctx.beginPath(); ctx.moveTo(-55, 0); ctx.lineTo(0, -190); ctx.lineTo(55, 0); ctx.moveTo(0, -85); ctx.lineTo(0, 5); ctx.stroke();
    Art.rr(ctx, -92, -220, 184, 135, 8); ctx.fillStyle = '#fffdf4'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#b07c91'; ctx.stroke();
    malStroke(ctx, [[-62, -125], [-32, -164], [2, -135], [35, -177], [62, -142]], '#ff7eb6', 8);
    Art.roundStar(ctx, 45 + Math.sin(t) * 2, -190, 16, '#ffd23f', '#694b82');
    ctx.restore();
  },
};

Malyandria.normalize();

// Портал появляется на альбомном листе: любые линии и любой цвет подходят.
G.scenes.malyandriaAwaken = {
  enter() {
    this.phase = 0; this.path = []; this.door = ''; this.stars = []; this.drawing = false;
    this.dots = [[470, 245], [610, 185], [735, 270], [650, 360], [500, 345]];
    UI.homeButton(this); Voice.say('Космик нашёл альбомный лист, которого мы не рисовали. Проведи пальцем по пустому кругу и нарисуй свою звезду!');
  },
  down(x, y) {
    if (this.phase === 0 && x > 350 && x < 930 && y > 145 && y < 550) { this.drawing = true; this.path = [[x, y]]; return; }
    if (this.phase === 1) {
      const cols = ['#ff7eb6', '#7ee8ff', '#ffd23f'];
      for (let i = 0; i < 3; i++) if (Math.hypot(x - (490 + i * 150), y - 535) < 58) {
        this.door = cols[i]; this.dataDoor(); this.phase = 2; Sound.chime(1.1); Voice.say('Дверь получила цвет! Теперь касайся светящихся точек и дорисуй созвездие.'); return;
      }
    }
    if (this.phase === 2) {
      const p = this.dots[this.stars.length];
      if (p && Math.hypot(x - p[0], y - p[1]) < 58) {
        this.stars.push(p); Sound.pop(0.9 + this.stars.length * 0.08); G.burst(p[0], p[1], { kind: 'star', n: 7, colors: ['#fff3a0', '#ff9ad5'] });
        if (this.stars.length === this.dots.length) {
          const d = Malyandria.data(); d.portal.constellation = this.stars.slice(); Malyandria.open();
          Sound.magic(); Voice.say('Лист ожил и стал порталом! На карте появилась планета, которую можно достраивать вместе.');
          G.wait(1.5, () => { if (G.scene === this) G.go('map', { reveal: MALYANDRIA_PLANET.id }); }); this.phase = 3;
        }
      }
    }
  },
  dataDoor() { const d = Malyandria.data(); d.portal.door = this.door; S.save(); },
  move(x, y) {
    if (this.phase !== 0 || !this.drawing) return;
    const last = this.path[this.path.length - 1];
    if (Math.hypot(x - last[0], y - last[1]) < 9) return;
    this.path.push([M.clamp(x, 350, 930), M.clamp(y, 145, 550)]);
    if (this.path.length > 80) this.path.splice(1, 1);
    if (malLength(this.path) >= 230 && this.path.length >= 8) {
      const d = Malyandria.data(); d.portal.star = malSimplify(this.path, 36); S.save();
      this.phase = 1; this.drawing = false; Sound.magic(); Voice.say('Звезда готова! Выбери цвет невидимой двери. Любой цвет откроет путь.');
    }
  },
  up() { this.drawing = false; },
  draw(ctx) {
    const t = G.t, v = G.view, g = ctx.createLinearGradient(0, v.y0, 0, v.y1); g.addColorStop(0, '#21173f'); g.addColorStop(1, '#765782');
    ctx.fillStyle = g; ctx.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0); Depth.layer(ctx, 0.25, () => Art.stars(ctx, 901, 90, t));
    Art.dragon(ctx, 170, 620, 0.68, { kind: 'kosmik', t, happy: this.phase > 0 });
    ctx.save(); ctx.shadowColor = 'rgba(20,10,45,0.45)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 15;
    Art.rr(ctx, 315, 100, 650, 490, 25); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.restore();
    ctx.save(); ctx.setLineDash([8, 9]); Art.ell(ctx, 640, 345, 205, 155); ctx.lineWidth = 4; ctx.strokeStyle = '#b6a2c5'; ctx.stroke(); ctx.restore();
    if (this.phase === 0) {
      malStroke(ctx, this.path, '#ff7eb6', 10); UI.text(ctx, 'Нарисуй звезду на чужом листе', 640, 45, 34, '#fff3c0', 'center', true);
      if (!this.path.length) Art.sparkle(ctx, 640, 345, 35 + Math.sin(t * 3) * 5, '#b07cff');
    } else {
      malStroke(ctx, Malyandria.data().portal.star, '#ff7eb6', 9);
      Art.roundStar(ctx, 825, 160, 24, '#ffd23f', '#694b82');
    }
    if (this.phase === 1) {
      UI.text(ctx, 'Выбери цвет двери', 640, 45, 34, '#fff3c0', 'center', true);
      const cols = ['#ff7eb6', '#7ee8ff', '#ffd23f'];
      for (let i = 0; i < 3; i++) { Art.ell(ctx, 490 + i * 150, 535, 47, 47, cols[i]); ctx.lineWidth = 5; ctx.strokeStyle = '#694b82'; ctx.stroke(); }
      Art.rr(ctx, 590, 260, 100, 165, 45); ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(125,100,150,0.45)'; ctx.stroke();
    }
    if (this.phase >= 2) {
      UI.text(ctx, this.phase === 2 ? 'Дорисуй созвездие: ' + this.stars.length + ' / 5' : 'Портал открыт!', 640, 45, 34, '#fff3c0', 'center', true);
      malStroke(ctx, this.stars, '#7ee8ff', 5);
      this.dots.forEach((p, i) => {
        if (i < this.stars.length) Art.roundStar(ctx, p[0], p[1], 17, '#ffd23f', '#694b82');
        else if (i === this.stars.length) { Art.ell(ctx, p[0], p[1], 32 + Math.sin(t * 4) * 5, 32 + Math.sin(t * 4) * 5, 'rgba(176,124,255,0.25)'); Art.sparkle(ctx, p[0], p[1], 22, '#b07cff'); }
      });
    }
    if (this.phase === 3) { ctx.save(); ctx.globalAlpha = 0.35 + Math.sin(t * 4) * 0.12; Art.ell(ctx, 640, 345, 205, 155); ctx.fillStyle = Art.rg(ctx, 640, 345, 210, this.door, 'rgba(255,255,255,0)'); ctx.fill(); ctx.restore(); }
    Depth.atmosphere(ctx, t);
  },
};

G.scenes.malyandriaIntro = {
  enter() {
    this.i = 0; UI.homeButton(this);
    this.lines = [
      'Привет! Я Мазок. Добро пожаловать на планету-черновик. Здесь холмы ждут цвета, реки — мостов, а жители — новых идей.',
      'Раньше каждый придуманный ребёнком штрих менял Маляндрию. Но жители забыли, что можно рисовать просто так, без правильного ответа.',
      'Смотри: даже Космик когда-то был здесь последней задумкой — драконом, который найдёт новых авторов. Значит, он нашёл тебя!',
      'Выбирай любые игры. Твои мосты, флаг, созвездие и острова останутся на планете. Красиво бывает по-разному!'
    ];
    UI.add(this, { x: 1200, y: 620, r: 50, icon: 'next', color: '#ff7eb6', pulse: true, onTap: () => this.next() }); Voice.say(this.lines[0]);
  },
  next() {
    if (this.i < this.lines.length - 1) { this.i++; Voice.say(this.lines[this.i]); }
    else { Malyandria.meet(); G.go('home'); }
  },
  down(x, y) { if (y > 545 && x > 260 && x < 1080) this.next(); },
  draw(ctx) {
    const t = G.t; World.bg(ctx, t, { noDecor: true, noBeacon: true });
    Art.dragon(ctx, 350, 585, 0.95, { kind: 'mazok', t, happy: this.i >= 2 }); Art.dragon(ctx, 930, 585, 0.65, { kind: 'kosmik', t: t + 1, happy: true });
    Art.rr(ctx, 180, 490, 920, 175, 34); ctx.fillStyle = 'rgba(255,253,244,0.96)'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#b07cff'; ctx.stroke();
    UI.wrap(ctx, this.lines[this.i], 640, 535, 830, 25, '#51345f', 34);
  },
};

const MAL_STORIES = {
  1: ['Первый штрих уже изменил планету! Мазок вспомнил: здесь никогда не сравнивали рисунки. Каждый новый вариант открывал ещё одну дорогу.', 'Теперь жители смотрят на твой рисунок и пробуют добавить собственные линии.'],
  2: ['В старой мастерской нашлись надписи: «Маляндрия — общий черновик галактики». Оказывается, здесь придумывали формы облаков, смешивали цвета и пробовали новые созвездия.', 'А последней задумкой был Космик — дракон, который однажды приведёт сюда новых авторов.'],
  3: ['Жители снова взяли карандаши, но пока ждут подсказку. Мазок знает: настоящий финал начнётся, когда они решат придумывать сами.', 'Ещё немного творческих игр — и у каждого жителя появится собственная идея!']
};
G.scenes.malyandriaStory = {
  enter(args) {
    this.ch = M.clamp((args && args.chapter) || Malyandria.data().chapter, 1, 3); this.i = 0;
    Malyandria.data().pending = false; S.save(); UI.homeButton(this);
    UI.add(this, { x: 1200, y: 620, r: 50, icon: 'next', color: '#b07cff', pulse: true, onTap: () => this.next() }); Voice.say(MAL_STORIES[this.ch][0]);
  },
  next() { if (this.i === 0) { this.i = 1; Voice.say(MAL_STORIES[this.ch][1]); } else G.go('home'); },
  down(x, y) { if (y > 535 && x > 170 && x < 1110) this.next(); },
  draw(ctx) {
    const t = G.t; World.bg(ctx, t, { noDecor: true, noBeacon: true });
    Art.dragon(ctx, 280, 590, 0.82, { kind: 'mazok', t, happy: true }); Art.dragon(ctx, 1000, 585, 0.6, { kind: 'kosmik', t: t + 1 });
    Art.rr(ctx, 145, 515, 990, 155, 32); ctx.fillStyle = 'rgba(255,253,244,0.97)'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#ff7eb6'; ctx.stroke();
    UI.text(ctx, 'Глава ' + this.ch, 640, 100, 35, '#fff3c0', 'center', true); UI.wrap(ctx, MAL_STORIES[this.ch][this.i], 640, 553, 900, 25, '#51345f', 33);
  },
};

G.scenes.malyandriaFinale = {
  enter() {
    if (Malyandria.data().finale) { this.replay = true; this.phase = 3; this.ideas = 4; }
    else { this.replay = false; this.phase = 0; this.ideas = 0; }
    // Сцены живут всю сессию: при повторном входе очищаем и счётчик, и все четыре цели.
    // Иначе после выхода домой круги выглядели нажатыми, но уже не принимали касания.
    for (let i = 0; i < MAL_IDEA_POINTS.length; i++) this['idea' + i] = false;
    this.named = false; UI.homeButton(this);
    UI.add(this, { x: 1200, y: 620, r: 50, icon: 'next', color: '#ff7eb6', pulse: true, hidden: !this.replay, onTap: () => G.go('home') });
    Voice.say(this.replay ? 'Смотри, каким стал твой мир! Можно вернуться домой или выбрать любую игру и нарисовать новую деталь.' : 'Все твои идеи ожили! Коснись каждого светящегося круга с надписью «Коснись» и верни жителям их собственные карандаши.');
  },
  down(x, y) {
    if (this.phase === 0) {
      const pts = MAL_IDEA_POINTS;
      for (let i = 0; i < 4; i++) if (!(this['idea' + i]) && Math.hypot(x - pts[i][0], y - pts[i][1]) < 75) {
        this['idea' + i] = true; this.ideas++; Sound.pop(0.9 + i * 0.1); G.burst(pts[i][0], pts[i][1], { kind: 'star', n: 12, colors: MAL_COLORS });
        if (this.ideas === 4) { this.phase = 1; Sound.magic(); Voice.say('Теперь жители придумывают сами! Выбери имя, которым планета будет гордиться.'); }
        return;
      }
    } else if (this.phase === 1) {
      for (let i = 0; i < 3; i++) if (Math.abs(x - (400 + i * 240)) < 108 && Math.abs(y - 535) < 48) {
        const d = Malyandria.data(); d.worldName = MAL_NAMES[i]; MALYANDRIA_PLANET.name = d.worldName; S.save();
        this.named = true; this.phase = 2; Sound.chime(1.2); Voice.say(d.worldName + '! Отличное имя. Коснись большого листа и поставь последний авторский штрих.'); return;
      }
    } else if (this.phase === 2 && Math.abs(x - 640) < 190 && Math.abs(y - 340) < 125) {
      this.phase = 3; Malyandria.finish(); Sound.win(); G.burst(640, 340, { kind: 'confetti', n: 60, colors: MAL_COLORS, speed: 300 });
      Voice.say('Ура! Теперь жители снова придумывают сами, а твой первый рисунок-портал остаётся на планете. Возвращайся с новыми идеями!');
      const next = this.buttons[this.buttons.length - 1]; if (next) next.hidden = false;
    }
  },
  draw(ctx) {
    const t = G.t; World.bg(ctx, t, { noDecor: true, noBeacon: true });
    Art.dragon(ctx, 185, 610, 0.67, { kind: 'mazok', t, happy: this.phase >= 1 }); Art.dragon(ctx, 1100, 610, 0.53, { kind: 'kosmik', t: t + 1, happy: true });
    if (this.phase === 0) {
      UI.text(ctx, 'Дай жителям их идеи: ' + this.ideas + ' / 4', 640, 55, 35, '#fff3c0', 'center', true);
      const pts = MAL_IDEA_POINTS;
      pts.forEach((p, i) => {
        const done = this['idea' + i];
        if (!done) {
          const pulse = 3 + Math.sin(t * 4 + i) * 3;
          ctx.save(); ctx.globalAlpha = 0.22; Art.ell(ctx, p[0], p[1], 82 + pulse, 72 + pulse, '#fff3a0'); ctx.restore();
          ctx.save(); ctx.setLineDash([11, 8]); ctx.lineDashOffset = -t * 24; Art.ell(ctx, p[0], p[1], 75 + pulse, 65 + pulse); ctx.lineWidth = 5; ctx.strokeStyle = '#ffd23f'; ctx.stroke(); ctx.restore();
        }
        Art.ell(ctx, p[0], p[1], 67, 57, done ? MAL_COLORS[i] : '#fffdf4'); ctx.lineWidth = 4; ctx.strokeStyle = '#79588d'; ctx.stroke();
        if (done) Art.icon(ctx, i % 2 ? 'star' : 'brush', p[0], p[1], 0.8, t);
        else {
          Art.sparkle(ctx, p[0], p[1] - 25, 16 + Math.sin(t * 3 + i) * 3, '#b07cff');
          UI.text(ctx, 'КОСНИСЬ', p[0], p[1] + 15, 18, '#694b82', 'center', false);
        }
      });
    } else {
      UI.text(ctx, this.phase === 1 ? 'Как назовём планету?' : this.phase === 2 ? 'Один последний штрих — твой!' : Malyandria.data().worldName + ' создана вместе!', 640, 55, 35, '#fff3c0', 'center', true);
      ctx.save(); ctx.shadowColor = 'rgba(45,25,70,0.35)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 10; Art.rr(ctx, 450, 215, 380, 250, 18); ctx.fillStyle = '#fffdf4'; ctx.fill(); ctx.restore();
      malStroke(ctx, Malyandria.data().portal.star.map(p => [640 + (p[0] - 640) * 0.3, 340 + (p[1] - 345) * 0.32]), '#ff7eb6', 5);
      if (this.phase === 2) Art.sparkle(ctx, 640, 340, 45 + Math.sin(t * 3) * 5, '#b07cff');
      if (this.phase === 3) { Art.roundStar(ctx, 640, 335, 72, '#ffd23f', '#694b82'); UI.text(ctx, Malyandria.data().worldName, 640, 430, 27, '#694b82', 'center', true); }
      if (this.phase === 1) for (let i = 0; i < 3; i++) { Art.rr(ctx, 292 + i * 240, 487, 216, 96, 28); ctx.fillStyle = MAL_COLORS[i]; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#694b82'; ctx.stroke(); UI.text(ctx, MAL_NAMES[i], 400 + i * 240, 547, 25, '#392747', 'center', true); }
    }
    if (this.phase < 3) {
      const hint = this.phase === 0 ? 'Коснись каждого светящегося круга' : this.phase === 1 ? 'Теперь выбери одно из трёх имён внизу' : 'Коснись большого листа в центре';
      Art.rr(ctx, 320, 99, 640, 56, 28); ctx.fillStyle = 'rgba(255,253,244,0.96)'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#ffd23f'; ctx.stroke();
      UI.text(ctx, hint, 640, 128, 25, '#51345f', 'center', false);
    }
    if (this.phase === 3) UI.text(ctx, 'Жители придумывают сами • Любой новый рисунок меняет мир', 640, 520, 26, '#fff3c0', 'center', true);
  },
};

// Бумажный 2.5D-мир: слои имеют глубину, а все игровые цели остаются в своих координатах.
const malOldBg = World.bg;
World.bg = function (ctx, t, opt) {
  opt = opt || {};
  const pd = PLANET_BY_ID[opt.planet || S.data.planet];
  if (!pd || !pd.malyandria) return malOldBg.call(World, ctx, t, opt);
  const v = G.view, d = Malyandria.data(), c = d.creations;
  const sky = ctx.createLinearGradient(0, v.y0, 0, 570); sky.addColorStop(0, '#514579'); sky.addColorStop(0.58, '#c7b4df'); sky.addColorStop(1, '#fff6dc');
  ctx.fillStyle = sky; ctx.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0);
  Depth.layer(ctx, 0.18, () => Art.stars(ctx, 1201, 75, t, 390));
  Depth.layer(ctx, 0.3, () => {
    ctx.save(); ctx.shadowColor = 'rgba(45,25,70,0.3)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 10; Art.ell(ctx, 1040, 135, 66, 66, '#fff3c0'); ctx.restore();
    Art.ell(ctx, 1020, 117, 13, 9, '#e8d7df'); Art.ell(ctx, 1060, 155, 17, 12, '#e8d7df');
  });
  if (c.stars.length) Depth.layer(ctx, 0.42, () => {
    const pts = c.stars.map(p => [180 + (p[0] - 150) * 0.7, 110 + (p[1] - 140) * 0.42]); malStroke(ctx, pts, 'rgba(126,232,255,0.65)', 3);
    pts.forEach(p => Art.roundStar(ctx, p[0], p[1], 9, '#fff3a0', '#76558e'));
  });
  Depth.layer(ctx, 0.36, () => malPaperHill(ctx, 405, '#ad98c1', 1.2, 2));
  Depth.layer(ctx, 0.55, () => malPaperHill(ctx, 455, '#d7c6e2', 3.4, 3));
  Depth.layer(ctx, 0.72, () => {
    const hills = [[80, 500, 250, 75], [380, 490, 230, 90], [690, 505, 250, 72], [990, 485, 260, 95]];
    hills.forEach((h, i) => { ctx.save(); ctx.shadowColor = 'rgba(70,45,90,0.22)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 8; Art.ell(ctx, h[0], h[1], h[2], h[3], c.hills[i] || '#f4edf5'); ctx.restore(); ctx.setLineDash([8, 8]); ctx.lineWidth = 3; ctx.strokeStyle = '#9479a8'; ctx.stroke(); ctx.setLineDash([]); });
  });
  if (c.islands.length) Depth.layer(ctx, 0.83, () => c.islands.forEach((o, i) => {
    const x = 250 + i * 170, y = 235 + (i % 2) * 70, yy = y + Math.sin(t * 1.2 + i) * 5;
    ctx.save(); ctx.shadowColor = 'rgba(45,25,70,0.25)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 12;
    ctx.beginPath(); ctx.moveTo(x - 55, yy); ctx.quadraticCurveTo(x, yy + 90, x + 55, yy); ctx.closePath(); ctx.fillStyle = '#9a7da9'; ctx.fill(); ctx.restore();
    Art.ell(ctx, x, yy, 58, 17, o.color); ctx.lineWidth = 3; ctx.strokeStyle = '#76558e'; ctx.stroke();
  }));
  Depth.haze(ctx, t);
  malPaperHill(ctx, 545, '#fffaf0', 2.1, 3); malPaperHill(ctx, 610, '#e9ddf2', 4.7, 3);
  c.bridges.forEach((p, i) => { const pts = p.map(q => [250 + (q[0] - 250) * 0.78, 500 + i * 34 + (q[1] - 300) * 0.12]); malStroke(ctx, pts, '#8f6a8e', 10); malStroke(ctx, pts, '#ffd8a8', 5); });
  if (c.flag.length) {
    ctx.lineWidth = 7; ctx.strokeStyle = '#8b5d75'; ctx.beginPath(); ctx.moveTo(1040, 500); ctx.lineTo(1040, 330); ctx.stroke();
    Art.rr(ctx, 1040, 335, 125, 82, 8); ctx.fillStyle = '#fff3c0'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#79588d'; ctx.stroke();
    c.flag.slice(0, 7).forEach((o, i) => { const x = 1060 + (i % 4) * 26, y = 355 + Math.floor(i / 4) * 35; if (o.shape === 'heart') Art.heart(ctx, x, y, 17, o.color); else if (o.shape === 'dot') Art.ell(ctx, x, y, 8, 8, o.color); else Art.roundStar(ctx, x, y, 10, o.color, null); });
  }
  c.creatures.slice(0, 3).forEach((p, i) => { const pts = p.map(q => [250 + i * 250 + (q[0] - 320) * 0.16, 505 + (q[1] - 320) * 0.12]); malStroke(ctx, pts, MAL_COLORS[i], 4); Art.ell(ctx, 250 + i * 250, 520, 28, 20, 'rgba(255,253,244,0.8)'); });
  if (d.portal.star.length) { ctx.save(); ctx.globalAlpha = 0.65; const pts = d.portal.star.map(p => [90 + (p[0] - 350) * 0.11, 485 + (p[1] - 145) * 0.11]); malStroke(ctx, pts, '#ff7eb6', 3); ctx.restore(); }
  if (!opt.noDecor) Depth.layer(ctx, 1.12, () => {
    for (let i = 0; i < 8; i++) { const x = 90 + i * 165, y = 590 + Math.sin(t + i) * 3; ctx.save(); ctx.translate(x, y); ctx.rotate(-0.5 + i * 0.17); ctx.fillStyle = MAL_COLORS[i % MAL_COLORS.length]; ctx.fillRect(-3, -18, 6, 30); ctx.restore(); }
  });
  Depth.atmosphere(ctx, t); if (!opt.noDecor) Depth.foreground(ctx, t, pd);
};
